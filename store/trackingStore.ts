// store/trackingStore.ts
// Holds background location tracking state.
// useLocationTracking.ts handles the actual expo-location calls.
// This store just exposes isTracking + lastLocation for UI components.

import { create } from 'zustand';
import * as Location from 'expo-location';
import { BACKGROUND_LOCATION_TASK, setActiveAssignmentId } from '../tasks/backgroundLocation';

interface TrackingStore {
   isTracking: boolean;
   lastLocation: Location.LocationObject | null;

   // Called by useLocationTracking when tracking starts
   setIsTracking: (value: boolean) => void;

   // Called by backgroundLocation task when a new GPS point arrives
   setLastLocation: (location: Location.LocationObject) => void;

   // Called by useEndDuty to stop tracking
   stopTracking: () => Promise<void>;
}

export const useTrackingStore = create<TrackingStore>((set) => ({
   isTracking: false,
   lastLocation: null,

   setIsTracking: (value) => set({ isTracking: value }),

   setLastLocation: (location) => set({ lastLocation: location, isTracking: true }),

   // Stops expo-location background task and resets state
   stopTracking: async () => {
      try {
         setActiveAssignmentId(null);
         const isRunning = await Location.hasStartedLocationUpdatesAsync(
            BACKGROUND_LOCATION_TASK,
         );
         if (isRunning) {
            await Location.stopLocationUpdatesAsync(BACKGROUND_LOCATION_TASK);
         }
      } catch (err) {
         console.warn('[trackingStore] stopTracking error:', err);
      } finally {
         set({ isTracking: false });
      }
   },
}));
