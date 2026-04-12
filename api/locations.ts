// api/locations.ts

import client from './client';
import { EmployeeLocation } from '../types/location';

/**
 * Fetches the latest known location for every active employee.
 * GET /api/v1/locations/latest
 */
export const getLatestLocations = async (): Promise<EmployeeLocation[]> => {
   const response = await client.get('/locations/latest');

   const data = response.data?.data ?? response.data ?? [];
   return Array.isArray(data) ? data : [];
};
