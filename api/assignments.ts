// api/assignments.ts

import client from './client';
import { Assignment, RouteCenter } from '../types/assignment';

// ─── Normaliser ───────────────────────────────────────────────────────────────

/**
 * Converts a raw MongoDB assignment document (with populated fields)
 * into the clean Assignment shape the UI expects.
 *
 * API returns:
 *   _id, employeeId: { _id, name, email, role },
 *   routeId: { _id, name, centers: [{ _id, name, lat, lng, radius, order, address }] },
 *   date (ISO string), status (lowercase), visitStatuses: [{ centerId, status, visitedAt, note }]
 *
 * UI expects:
 *   id, title, employeeName, date (YYYY-MM-DD), status (lowercase),
 *   routeCenters: [{ id, name, latitude, longitude, geofenceRadius, visitStatus (lowercase), visitedAt, note, order }]
 */
const normalise = (raw: any): Assignment => {
   const centers: any[] = raw.routeId?.centers ?? [];
   const visitStatuses: any[] = raw.visitStatuses ?? [];

   // Sort centers by order so the UI always shows them in visit sequence
   const sortedCenters = [...centers].sort((a, b) => (a.order ?? 0) - (b.order ?? 0));

   const routeCenters: RouteCenter[] = sortedCenters.map((c) => {
      // Match this center to its visitStatus entry by centerId
      const vs = visitStatuses.find(
         (v) => String(v.centerId) === String(c._id),
      );

      return {
         id: String(c._id),
         name: c.name ?? '',
         address: c.address ?? '',
         latitude: c.lat,
         longitude: c.lng,
         geofenceRadius: c.radius,
         order: c.order ?? 0,
         visitStatus: vs?.status ?? 'pending',   // keep backend lowercase directly
         visitedAt: vs?.visitedAt ?? null,
         note: vs?.note ?? null,
      };
   });

   return {
      id: String(raw._id),
      title: raw.routeId?.name ?? 'Unnamed Route',
      employeeName: raw.employeeId?.name ?? 'Unknown',
      employeeId: String(raw.employeeId?._id ?? raw.employeeId ?? ''),
      date: (raw.date ?? '').split('T')[0],       // strip time part → YYYY-MM-DD
      status: raw.status ?? 'pending',            // keep backend lowercase directly
      routeCenters,
      startedAt: raw.startedAt ?? null,
      completedAt: raw.completedAt ?? null,
   };
};

// ─── API functions ────────────────────────────────────────────────────────────

/**
 * Fetches all assignments for the given date.
 * GET /api/v1/assignments?date=YYYY-MM-DD
 */
export const getAssignments = async (date?: string): Promise<Assignment[]> => {
   const response = await client.get('/assignments', {
      params: date ? { date } : undefined,
   });

   // Backend wraps result: { status, message, assignments: [...], pagination }
   const raw: any[] = response.data?.assignments ?? [];
   return Array.isArray(raw) ? raw.map(normalise) : [];
};

/**
 * Fetches a single assignment with full details.
 * GET /api/v1/assignments/:id
 */
export const getAssignment = async (id: string): Promise<Assignment> => {
   const response = await client.get(`/assignments/${id}`);
   // Single-item endpoint wraps: { status, message, data: { assignment, progress } }
   const raw = response.data?.data?.assignment ?? response.data?.assignment ?? response.data;
   return normalise(raw);
};

/**
 * Ends an active assignment and returns session summary.
 * POST /api/v1/assignments/:id/end
 */
export const endAssignment = async (id: string): Promise<any> => {
   const response = await client.post(`/assignments/${id}/end`);
   // Adjust the path below to match whatever your backend returns
   return response.data?.data ?? response.data;
};
