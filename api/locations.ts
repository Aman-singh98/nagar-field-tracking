// api/locations.ts

import client from './client';
import { EmployeeLocation } from '../types/location';

/**
 * Fetches the latest known location for every active employee.
 * GET /api/v1/locations/latest
 */
export const getLatestLocations = async (): Promise<EmployeeLocation[]> => {
   const response = await client.get('/locations/latest');

   const data = response.data?.locations ?? response.data ?? [];
   return Array.isArray(data) ? data : [];
};


/**
 * Sends a single GPS point to the backend.
 * POST /api/v1/locations
 */
export const sendLocation = async (payload: {
   assignmentId: string;
   lat: number;
   lng: number;
   accuracy?: number;
   speed?: number;
   altitude?: number;
   heading?: number;
   timestamp: string;
}): Promise<void> => {
   await client.post('/locations', payload);
};