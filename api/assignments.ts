// import client from './client';
// import { Assignment } from '../types/assignment';

// const toTitleCase = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);

// const mapVisitStatus = (s: string): 'Visited' | 'Missed' | 'Pending' => {
//    if (s === 'visited') return 'Visited';
//    if (s === 'skipped') return 'Missed';
//    return 'Pending';
// };

// /** Normalise a raw API assignment document into the UI's Assignment shape */
// const normalise = (raw: any): Assignment => {
//    const centers = raw.routeId?.centers ?? [];
//    const visitStatuses = raw.visitStatuses ?? [];

//    const routeCenters = centers.map((c: any) => {
//       const vs = visitStatuses.find(
//          (v: any) => String(v.centerId) === String(c._id),
//       );
//       return {
//          id: String(c._id),
//          name: c.name,
//          address: c.address ?? '',
//          lat: c.lat,
//          lng: c.lng,
//          geofenceRadius: c.radius,
//          visitStatus: mapVisitStatus(vs?.status ?? 'pending'),
//          visitedAt: vs?.visitedAt ?? null,
//          note: vs?.note ?? null,
//          order: c.order,
//       };
//    });

//    return {
//       id: String(raw._id),
//       title: raw.routeId?.name ?? 'Unnamed Route',
//       employeeName: raw.employeeId?.name ?? 'Unknown',
//       employeeId: String(raw.employeeId?._id ?? raw.employeeId ?? ''),
//       date: raw.date?.split('T')[0] ?? '',
//       status: toTitleCase(raw.status ?? 'pending') as Assignment['status'],
//       routeCenters,
//       startedAt: raw.startedAt ?? null,
//       completedAt: raw.completedAt ?? null,
//    };
// };

// export const getAssignments = async (date?: string): Promise<Assignment[]> => {
//    const response = await client.get('/assignments', {
//       params: date ? { date } : undefined,
//    });
//    const raw: any[] = response.data?.assignments ?? [];
//    return Array.isArray(raw) ? raw.map(normalise) : [];
// };

// export const getAssignment = async (id: string): Promise<Assignment> => {
//    const response = await client.get(`/assignments/${id}`);
//    const raw = response.data?.assignment ?? response.data?.data ?? response.data;
//    return normalise(raw);
// };

// api/assignments.ts

import client from './client';
import { Assignment, RouteCenter } from '../types/assignment';

// ─── Helpers ──────────────────────────────────────────────────────────────────

const toTitleCase = (s: string): string =>
   s ? s.charAt(0).toUpperCase() + s.slice(1) : 'Pending';

/** Maps backend status values → UI TitleCase values */
const mapVisitStatus = (s: string): 'Visited' | 'Missed' | 'Pending' => {
   if (s === 'visited') return 'Visited';
   if (s === 'skipped') return 'Missed';
   return 'Pending';
};

/** Maps assignment-level status */
const mapAssignmentStatus = (s: string): Assignment['status'] => {
   if (s === 'in_progress') return 'Active';
   if (s === 'completed') return 'Completed';
   return 'Pending';
};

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
 *   id, title, employeeName, date (YYYY-MM-DD), status (TitleCase),
 *   routeCenters: [{ id, name, lat, lng, geofenceRadius, visitStatus (TitleCase), visitedAt, note, order }]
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
         // lat: c.lat,
         // lng: c.lng,
         latitude: c.lat,   // ← matches RouteCenter type
         longitude: c.lng,  // ← matches RouteCenter type
         geofenceRadius: c.radius,         // radius → geofenceRadius
         order: c.order ?? 0,
         visitStatus: mapVisitStatus(vs?.status ?? 'pending'),
         visitedAt: vs?.visitedAt ?? null,
         note: vs?.note ?? null,
      };
   });

   return {
      id: String(raw._id),                                  // _id → id
      title: raw.routeId?.name ?? 'Unnamed Route',          // no title field → use route name
      employeeName: raw.employeeId?.name ?? 'Unknown',      // populated object → .name
      employeeId: String(raw.employeeId?._id ?? raw.employeeId ?? ''),
      date: (raw.date ?? '').split('T')[0],                 // strip time part → YYYY-MM-DD
      status: mapAssignmentStatus(raw.status ?? 'pending'), // lowercase → TitleCase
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

