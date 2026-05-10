// tasks/backgroundLocation.ts
// ─── Background Location Task ─────────────────────────────────────────────────
// Receives GPS fixes from the OS and writes them to the local SQLite queue.
// Queue-first strategy: every point is persisted locally before any network
// attempt — guaranteeing zero data loss on bad or absent connectivity.
//
// Flow per GPS fix:
//   OS delivers location → enqueuePoint() → syncPendingPoints() (optimistic)
//                        → setLastLocation() (updates UI dot on map)
//
// This file must be imported at the very top of the app entry point (index.ts)
// so defineTask() runs before any component mounts.

import * as TaskManager from 'expo-task-manager';
import * as Location from 'expo-location';
import { enqueuePoint } from '../services/locationQueueDb';
import { syncPendingPoints } from '../services/locationSyncService';
import { QueuedLocationPoint } from '../types/queue';
import { useTrackingStore } from '../store/trackingStore'; // ← Week 20 addition

export const BACKGROUND_LOCATION_TASK = 'background-location-task';

// ─── Active assignment ────────────────────────────────────────────────────────
// Stored as a module-level variable — survives between task invocations
// within the same JS runtime session.

export let activeAssignmentId: string | null = null;

/**
 * Sets the assignment ID that location points should be attributed to.
 * Call with a valid ID when duty starts, and null when duty ends.
 */
export const setActiveAssignmentId = (id: string | null): void => {
   activeAssignmentId = id;
};

// ─── Task definition ──────────────────────────────────────────────────────────

TaskManager.defineTask(
   BACKGROUND_LOCATION_TASK,
   async ({
      data,
      error,
   }: TaskManager.TaskManagerTaskBody<{ locations: Location.LocationObject[] }>) => {
      // ── Error guard ──────────────────────────────────────────────────────────
      if (error) {
         console.error('[BGTask] Location task error:', error.message);
         return;
      }

      const { locations } = data ?? {};
      const location = locations?.[0];

      if (!location) {
         console.warn('[BGTask] No location in payload');
         return;
      }

      // ── Week 20: Update last known location in store (drives map dot + F013) ─
      // getState() is the correct pattern here — hooks cannot be used in tasks.
      useTrackingStore.getState().setLastLocation(location);

      if (!activeAssignmentId) {
         // No active duty — discard point (but location dot still updates)
         return;
      }

      // Crypto.randomUUID() ki jagah yeh use karo
      const generateUUID = (): string => {
         return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, (c) => {
            const r = (Math.random() * 16) | 0;
            const v = c === 'x' ? r : (r & 0x3) | 0x8;
            return v.toString(16);
         });
      };

      // ── Build queue entry ────────────────────────────────────────────────────
      const point: QueuedLocationPoint = {
         id: generateUUID(),
         assignmentId: activeAssignmentId,
         lat: location.coords.latitude,
         lng: location.coords.longitude,
         accuracy: location.coords.accuracy ?? null,
         speed: location.coords.speed ?? null,
         altitude: location.coords.altitude ?? null,
         heading: location.coords.heading ?? null,
         timestamp: new Date(location.timestamp).toISOString(),
         synced: false,
         createdAt: new Date().toISOString(),
      };

      // ── Write to local queue first (guaranteed persistence) ──────────────────
      enqueuePoint(point);
      // console.log('[BGTask] Point queued:', point.lat, point.lng);

      // ── Optimistic upload — fire and forget ──────────────────────────────────
      syncPendingPoints().catch(() => {
         // Silent — offline scenario, sync will retry automatically
      });
   },
);


