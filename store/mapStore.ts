import { create } from 'zustand';
import { EmployeeLocation } from '../types/location';

interface MapState {
   locations: EmployeeLocation[];
   lastUpdatedAt: Date | null;
   isLoading: boolean;
   error: string | null;

   // Actions
   setLocations: (locations: EmployeeLocation[]) => void;
   setLoading: (isLoading: boolean) => void;
   setError: (error: string | null) => void;
}

/**
 * Holds the latest employee location pins shown on the live map.
 * Replaced wholesale on every 30-second poll.
 */
export const useMapStore = create<MapState>((set) => ({
   locations: [],
   lastUpdatedAt: null,
   isLoading: false,
   error: null,

   setLocations: (locations) =>
      set({ locations, lastUpdatedAt: new Date(), error: null }),

   setLoading: (isLoading) => set({ isLoading }),

   setError: (error) => set({ error, isLoading: false }),
}));
