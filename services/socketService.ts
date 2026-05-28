// services/socketService.ts
// F017 — Socket.io connection manager
// SRP: Only manages socket connection lifecycle. Business logic lives in the store.

import { io, Socket } from "socket.io-client";
import { getToken } from "../api/tokenStore";
import { BASE_URL } from "../api/client";
// import { getToken } from './tokenStore'; // your existing token store
// import { API_BASE_URL } from '../constants/config';

// ─── Event types ──────────────────────────────────────────────────────────────

export interface VisitUpdatedPayload {
  assignmentId: string;
  centerId: string;
  centerName: string;
  status?: "visited" | "skipped" | "pending";
  visitedAt?: string | null;
  timestamp?: string;
  outOfSequence?: boolean;
  rejected?: boolean;
  rejectionReason?: string;
  durationSeconds?: number;
}

type SocketEventMap = {
  "visit:updated": VisitUpdatedPayload;
  "visit:mark": { centerId: string; assignmentId: string }; // ← add this
  connect: undefined;
  disconnect: string;
  connect_error: Error;
};

export type VisitUpdatedHandler = (payload: VisitUpdatedPayload) => void;

// ─── Service ──────────────────────────────────────────────────────────────────

class SocketService {
  private socket: Socket | null = null;

  connect(): void {
    if (this.socket?.connected) {
      console.log("[SocketService] Already connected");
      return;
    }

    const token = getToken();
    if (!token) {
      console.warn("[SocketService] No auth token — skipping socket connect");
      return;
    }

    const socketUrl = BASE_URL.replace(/\/api.*$/, ""); // strips /api/v1 → base origin only
    this.socket = io(socketUrl, {
      auth: { token },
      transports: ["websocket"], // skip polling for mobile perf
      reconnection: true,
      reconnectionAttempts: 5,
      reconnectionDelay: 2000,
    });

    this.socket.on("connect", () => {
      console.log("[SocketService] Connected:", this.socket?.id);
    });

    this.socket.on("disconnect", (reason) => {
      console.log("[SocketService] Disconnected:", reason);
    });

    this.socket.on("connect_error", (err) => {
      console.warn("[SocketService] Connection error:", err.message);
    });

    this.socket.onAny((event, ...args) => {
      console.log("[SocketService] EVENT RECEIVED:", event, args);
    });
  }

  disconnect(): void {
    if (!this.socket) return;
    this.socket.disconnect();
    this.socket = null;
    console.log("[SocketService] Manually disconnected");
  }

  on<K extends keyof SocketEventMap>(
    event: K,
    handler: (payload: SocketEventMap[K]) => void,
  ): void {
    this.socket?.on(event as string, handler as (...args: unknown[]) => void);
  }

  off<K extends keyof SocketEventMap>(
    event: K,
    handler?: (payload: SocketEventMap[K]) => void,
  ): void {
    this.socket?.off(event as string, handler as (...args: unknown[]) => void);
  }

  get isConnected(): boolean {
    return this.socket?.connected ?? false;
  }

  private visitQueue: Array<{ centerId: string; assignmentId: string }> = [];

  markVisit(centerId: string, assignmentId: string): void {
    console.log("[Socket] Emitting visit:mark", { centerId, assignmentId });

    if (!this.socket?.connected) {
      // Duplicate queue entry mat karo
      const alreadyQueued = this.visitQueue.some(
        (q) => q.centerId === centerId,
      );
      if (alreadyQueued) {
        console.warn("[Socket] Already queued, skipping:", centerId);
        return;
      }

      console.warn("[Socket] Not connected yet — queuing visit:mark");
      this.visitQueue.push({ centerId, assignmentId });

      this.socket?.once("connect", () => {
        const queued = this.visitQueue.splice(0); // sab nikaalo
        queued.forEach((item) => {
          console.log(
            "[Socket] Now connected — emitting queued visit:mark",
            item.centerId,
          );
          this.socket?.emit("visit:mark", item, (ack: any) => {
            console.log("[Socket] visit:mark ack:", ack);
          });
        });
      });
      return;
    }

    this.socket.emit("visit:mark", { centerId, assignmentId }, (ack: any) => {
      console.log("[Socket] visit:mark ack from server:", ack);
    });
  }

  onConnect(handler: () => void): void {
    this.socket?.on("connect", handler);
  }

  offConnect(handler: () => void): void {
    this.socket?.off("connect", handler);
  }
}

// Singleton export — one socket for the whole app
export const socketService = new SocketService();
