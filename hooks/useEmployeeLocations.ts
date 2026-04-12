// hooks/useEmployeeLocations.ts

import { useCallback } from 'react';
import { getLatestLocations } from '../api/locations';
import { useMapStore } from '../store/mapStore';
import { usePolling } from './usePolling';

const POLL_INTERVAL_MS = 30_000;

export const useEmployeeLocations = (): {
   isLoading: boolean;
   error: string | null;
   lastUpdatedAt: Date | null;
   refetch: () => void;
} => {
   const { setLocations, setLoading, setError, isLoading, error, lastUpdatedAt } =
      useMapStore();

   const fetchLocations = useCallback(async () => {
      setLoading(true);
      try {
         const locations = await getLatestLocations();
         setLocations(locations);
      } catch (err: unknown) {
         const message =
            err instanceof Error ? err.message : 'Failed to fetch locations';
         setError(message);
      } finally {
         setLoading(false);
      }
   }, [setLocations, setLoading, setError]);

   // Uses the shared usePolling hook — pauses in background, no stale closures
   usePolling(fetchLocations, POLL_INTERVAL_MS);

   return { isLoading, error, lastUpdatedAt, refetch: fetchLocations };
};
