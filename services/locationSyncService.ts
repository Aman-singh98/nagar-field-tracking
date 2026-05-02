// services/locationSyncService.ts
// ─── Location Sync Service ────────────────────────────────────────────────────
// Single Responsibility: uploads pending queue points to the backend.
//
// Upload strategy:
//   1. Fetch up to BATCH_SIZE pending points (oldest-first)
//   2. Upload each point individually (fail-safe — one failure won't block others)
//   3. Mark successfully uploaded points as synced
//   4. Repeat until queue is empty or network fails
//
// This service is triggered:
//   - On app startup (catches any points missed while offline)
//   - On NetInfo connectivity change (device comes back online)
//   - Immediately after each new point is enqueued (optimistic upload)

import NetInfo from '@react-native-community/netinfo';
import client from '../api/client';
import {
   getPendingPoints,
   markSynced,
   getPendingCount,
} from './locationQueueDb';
import { LocationPostPayload, SyncStatus } from '../types/queue';

// ─── Constants ────────────────────────────────────────────────────────────────

/** Max points uploaded per sync cycle. Prevents overwhelming the backend. */
const BATCH_SIZE = 20;

// ─── State ────────────────────────────────────────────────────────────────────

/** Prevents concurrent sync cycles from running simultaneously */
let _isSyncing = false;

/** Subscribers notified when sync status changes (for UI indicator) */
const _statusListeners = new Set<(status: SyncStatus) => void>();

// ─── Public API ───────────────────────────────────────────────────────────────

/**
 * Attempts to upload all pending queue points to the backend.
 * Safe to call multiple times — concurrent calls are debounced.
 *
 * @returns Number of points successfully uploaded in this cycle
 */
export const syncPendingPoints = async (): Promise<number> => {
   if (_isSyncing) return 0;

   const isConnected = await checkConnectivity();
   if (!isConnected) return 0;

   const pendingCount = getPendingCount();
   if (pendingCount === 0) return 0;

   _isSyncing = true;
   notifyListeners('syncing');

   let totalUploaded = 0;

   try {
      // Loop until queue is empty or network fails
      while (true) {
         const batch = getPendingPoints(BATCH_SIZE);
         if (batch.length === 0) break;

         let batchUploaded = 0;
         let networkFailed = false;

         for (const point of batch) {
            const payload: LocationPostPayload = {
               pointId: point.id,
               assignmentId: point.assignmentId,
               lat: point.lat,
               lng: point.lng,
               accuracy: point.accuracy,
               speed: point.speed,
               altitude: point.altitude,
               heading: point.heading,
               timestamp: point.timestamp,
            };

            const success = await uploadPoint(payload);

            if (success) {
               markSynced(point.id);
               batchUploaded++;
            } else {
               // Network failure — stop this cycle, retry on next trigger
               networkFailed = true;
               break;
            }
         }

         totalUploaded += batchUploaded;

         // Stop if network failed or batch was smaller than limit (queue exhausted)
         if (networkFailed || batch.length < BATCH_SIZE) break;
      }
   } finally {
      _isSyncing = false;
      const remaining = getPendingCount();
      notifyListeners(remaining === 0 ? 'synced' : 'pending');
   }

   return totalUploaded;
};

/**
 * Subscribes to sync status changes.
 * Used by the UI sync indicator (orange/green dot).
 *
 * @returns Unsubscribe function — call on component unmount
 */
export const subscribeSyncStatus = (
   listener: (status: SyncStatus) => void,
): (() => void) => {
   _statusListeners.add(listener);

   // Immediately emit current status to new subscriber
   const pending = getPendingCount();
   listener(pending === 0 ? 'synced' : 'pending');

   return () => _statusListeners.delete(listener);
};

/**
 * Registers a NetInfo listener that triggers sync whenever
 * the device regains internet connectivity.
 * Call once at app startup (in _layout.tsx).
 *
 * @returns Unsubscribe function
 */
export const startConnectivityListener = (): (() => void) => {
   const unsubscribe = NetInfo.addEventListener((state) => {
      const isConnected = state.isConnected && state.isInternetReachable !== false;
      if (isConnected) {
         syncPendingPoints();
      }
   });

   return unsubscribe;
};

// ─── Internal helpers ─────────────────────────────────────────────────────────

/**
 * Uploads a single location point to the backend.
 * Returns true on success (2xx), false on any failure.
 * 409 Conflict (duplicate pointId) is treated as success — idempotent.
 */
const uploadPoint = async (payload: LocationPostPayload): Promise<boolean> => {
   try {
      await client.post('/locations', payload);
      return true;
   } catch (error: any) {
      // 409 = duplicate pointId — backend already has this point
      if (error?.status === 409) return true;
      // Any other error — network failure, server error, etc.
      return false;
   }
};

/**
 * Checks current network connectivity.
 */
const checkConnectivity = async (): Promise<boolean> => {
   const state = await NetInfo.fetch();
   return !!(state.isConnected && state.isInternetReachable !== false);
};

/**
 * Notifies all registered status listeners.
 */
const notifyListeners = (status: SyncStatus): void => {
   _statusListeners.forEach((listener) => listener(status));
};
