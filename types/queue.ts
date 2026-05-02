// types/queue.ts
// ─── Location Queue Types ─────────────────────────────────────────────────────
// Defines the shape of a queued location point stored locally in SQLite.
// Each point is written to the queue before any network attempt is made,
// guaranteeing zero data loss on flaky or absent connections.

export interface QueuedLocationPoint {
   /** Device-generated UUID — used for duplicate prevention on the backend */
   id: string;

   /** The assignment this point belongs to */
   assignmentId: string;

   /** GPS coordinates */
   lat: number;
   lng: number;

   /** Optional GPS metadata */
   accuracy: number | null;
   speed: number | null;
   altitude: number | null;
   heading: number | null;

   /** ISO 8601 timestamp of when the GPS fix was taken */
   timestamp: string;

   /** Whether this point has been successfully uploaded to the backend */
   synced: boolean;

   /** ISO 8601 timestamp of when this record was created locally */
   createdAt: string;
}

/** Payload shape expected by POST /api/v1/locations */
export interface LocationPostPayload {
   pointId: string;
   assignmentId: string;
   lat: number;
   lng: number;
   accuracy?: number | null;
   speed?: number | null;
   altitude?: number | null;
   heading?: number | null;
   timestamp: string;
}

/** Sync status for the UI indicator */
export type SyncStatus = 'synced' | 'pending' | 'syncing';
