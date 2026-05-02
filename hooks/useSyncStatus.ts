// hooks/useSyncStatus.ts
// ─── Sync Status Hook ─────────────────────────────────────────────────────────
// Subscribes to the sync service and returns the current sync status.
// Used by the home screen to show the orange/green dot indicator (F092).
//
// Usage:
//   const status = useSyncStatus();
//   // 'synced'  → green dot  — all points uploaded
//   // 'pending' → orange dot — points waiting to upload
//   // 'syncing' → pulse dot  — upload in progress

import { useEffect, useState } from 'react';
import { subscribeSyncStatus } from '../services/locationSyncService';
import { SyncStatus } from '../types/queue';

export const useSyncStatus = (): SyncStatus => {
   const [status, setStatus] = useState<SyncStatus>('synced');

   useEffect(() => {
      const unsubscribe = subscribeSyncStatus(setStatus);
      return unsubscribe;
   }, []);

   return status;
};
