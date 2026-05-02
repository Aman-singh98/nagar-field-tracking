// services/locationQueueDb.ts
// ─── SQLite Queue Database Layer ──────────────────────────────────────────────
// Single Responsibility: owns the SQLite schema and all raw DB operations.
// No business logic lives here — only data access functions.
//
// Table: location_queue
//   id          TEXT PRIMARY KEY   — device UUID (used for dedup on backend)
//   assignmentId TEXT NOT NULL
//   lat          REAL NOT NULL
//   lng          REAL NOT NULL
//   accuracy     REAL
//   speed        REAL
//   altitude     REAL
//   heading      REAL
//   timestamp    TEXT NOT NULL      — ISO 8601 GPS fix time
//   synced       INTEGER NOT NULL   — 0 = pending, 1 = synced
//   createdAt    TEXT NOT NULL      — ISO 8601 local insert time

import * as SQLite from 'expo-sqlite';
import { QueuedLocationPoint } from '../types/queue';

const DB_NAME = 'nagar_location.db';
const TABLE = 'location_queue';

// ─── Singleton DB connection ──────────────────────────────────────────────────
let _db: SQLite.SQLiteDatabase | null = null;

const getDb = (): SQLite.SQLiteDatabase => {
   if (!_db) {
      _db = SQLite.openDatabaseSync(DB_NAME);
   }
   return _db;
};

// ─── Schema ───────────────────────────────────────────────────────────────────

/**
 * Creates the location_queue table if it does not already exist.
 * Safe to call multiple times (idempotent).
 * Must be called once at app startup before any queue operations.
 */
export const initLocationQueueDb = (): void => {
   const db = getDb();
   db.execSync(`
    CREATE TABLE IF NOT EXISTS ${TABLE} (
      id           TEXT PRIMARY KEY,
      assignmentId TEXT NOT NULL,
      lat          REAL NOT NULL,
      lng          REAL NOT NULL,
      accuracy     REAL,
      speed        REAL,
      altitude     REAL,
      heading      REAL,
      timestamp    TEXT NOT NULL,
      synced       INTEGER NOT NULL DEFAULT 0,
      createdAt    TEXT NOT NULL
    );
    CREATE INDEX IF NOT EXISTS idx_synced ON ${TABLE} (synced, createdAt);
  `);
};

// ─── Write ────────────────────────────────────────────────────────────────────

/**
 * Inserts a new location point into the local queue.
 * Always writes locally first — network is attempted separately.
 */
export const enqueuePoint = (point: QueuedLocationPoint): void => {
   const db = getDb();
   db.runSync(
      `INSERT OR IGNORE INTO ${TABLE}
      (id, assignmentId, lat, lng, accuracy, speed, altitude, heading, timestamp, synced, createdAt)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, 0, ?)`,
      [
         point.id,
         point.assignmentId,
         point.lat,
         point.lng,
         point.accuracy,
         point.speed,
         point.altitude,
         point.heading,
         point.timestamp,
         point.createdAt,
      ],
   );
};

// ─── Read ─────────────────────────────────────────────────────────────────────

/**
 * Returns all unsynced points ordered oldest-first.
 * Oldest-first order is critical — the geofence engine requires
 * chronological entry points to correctly detect center visits.
 *
 * @param limit  Max rows to return (default 20 — batch size for upload)
 */
export const getPendingPoints = (limit = 20): QueuedLocationPoint[] => {
   const db = getDb();
   const rows = db.getAllSync<Record<string, unknown>>(
      `SELECT * FROM ${TABLE} WHERE synced = 0 ORDER BY createdAt ASC LIMIT ?`,
      [limit],
   );
   return rows.map(rowToPoint);
};

/**
 * Returns the count of unsynced points.
 * Used by the sync status indicator to show orange/green dot.
 */
export const getPendingCount = (): number => {
   const db = getDb();
   const result = db.getFirstSync<{ count: number }>(
      `SELECT COUNT(*) as count FROM ${TABLE} WHERE synced = 0`,
   );
   return result?.count ?? 0;
};

// ─── Update ───────────────────────────────────────────────────────────────────

/**
 * Marks a successfully uploaded point as synced.
 * Called after a confirmed 2xx response from the backend.
 */
export const markSynced = (id: string): void => {
   const db = getDb();
   db.runSync(`UPDATE ${TABLE} SET synced = 1 WHERE id = ?`, [id]);
};

/**
 * Marks multiple points as synced in a single transaction.
 * More efficient than calling markSynced() in a loop.
 */
export const markSyncedBatch = (ids: string[]): void => {
   if (ids.length === 0) return;
   const db = getDb();
   const placeholders = ids.map(() => '?').join(', ');
   db.runSync(
      `UPDATE ${TABLE} SET synced = 1 WHERE id IN (${placeholders})`,
      ids,
   );
};

// ─── Cleanup ──────────────────────────────────────────────────────────────────

/**
 * Deletes synced points older than the given number of days.
 * Prevents unbounded database growth. Call weekly or on logout.
 *
 * @param olderThanDays  Default: 7 days
 */
export const purgeSyncedPoints = (olderThanDays = 7): void => {
   const db = getDb();
   const cutoff = new Date(
      Date.now() - olderThanDays * 24 * 60 * 60 * 1000,
   ).toISOString();
   db.runSync(
      `DELETE FROM ${TABLE} WHERE synced = 1 AND createdAt < ?`,
      [cutoff],
   );
};

// ─── Internal helper ──────────────────────────────────────────────────────────

const rowToPoint = (row: Record<string, unknown>): QueuedLocationPoint => ({
   id: row.id as string,
   assignmentId: row.assignmentId as string,
   lat: row.lat as number,
   lng: row.lng as number,
   accuracy: row.accuracy as number | null,
   speed: row.speed as number | null,
   altitude: row.altitude as number | null,
   heading: row.heading as number | null,
   timestamp: row.timestamp as string,
   synced: (row.synced as number) === 1,
   createdAt: row.createdAt as string,
});
