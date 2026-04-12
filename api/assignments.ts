// api/assignments.ts

import client from './client';
import { Assignment } from '../types/assignment';

/**
 * Fetches all assignments, optionally filtered by date.
 * GET /api/v1/assignments?date=YYYY-MM-DD
 */
export const getAssignments = async (date?: string): Promise<Assignment[]> => {
   const response = await client.get('/assignments', {
      params: date ? { date } : undefined,
   });

   // Backend returns: { status, message, data: [...] }
   const data = response.data?.data ?? response.data ?? [];
   return Array.isArray(data) ? data : [];
};

/**
 * Fetches a single assignment with its route centers and visit statuses.
 * GET /api/v1/assignments/:id
 */
export const getAssignment = async (id: string): Promise<Assignment> => {
   const response = await client.get(`/assignments/${id}`);
   return response.data?.data ?? response.data;
};
