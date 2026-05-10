// // hooks/useLocationTracking.ts
// // Starts/stops background GPS tracking and keeps trackingStore in sync.
// // F013 — setIsTracking() drives the green/red dot on AssignmentDetailScreen.

// import { useEffect } from 'react';
// import * as Location from 'expo-location';
// import { BACKGROUND_LOCATION_TASK, setActiveAssignmentId } from '../tasks/backgroundLocation';
// import { useTrackingStore } from '../store/trackingStore';

// export const useLocationTracking = (assignmentId: string | null): void => {
//    const setIsTracking = useTrackingStore(s => s.setIsTracking);

//    const startTracking = async () => {
//       console.log('[Tracking] Starting...');
//       setActiveAssignmentId(assignmentId);

//       const { status } = await Location.requestBackgroundPermissionsAsync();
//       console.log('[Tracking] Permission status:', status);
//       if (status !== 'granted') {
//          console.warn('[Tracking] Background permission denied');
//          setIsTracking(false);
//          return;
//       }

//       const isAlreadyRunning = await Location.hasStartedLocationUpdatesAsync(
//          BACKGROUND_LOCATION_TASK,
//       );
//       if (isAlreadyRunning) {
//          console.log('[Tracking] Already running');
//          setIsTracking(true); // store reflects reality
//          return;
//       }

//       await Location.startLocationUpdatesAsync(BACKGROUND_LOCATION_TASK, {
//          accuracy: Location.Accuracy.High,
//          timeInterval: 5_000,
//          distanceInterval: 0,
//          showsBackgroundLocationIndicator: true,
//          foregroundService: {
//             notificationTitle: 'Tracking active',
//             notificationBody: 'GPS running — your route is being recorded.',
//             notificationColor: '#4F46E5',
//          },
//       });

//       setIsTracking(true);
//       console.log('[Tracking] Background tracking started ✅');
//    };

//    const stopTracking = async () => {
//       setActiveAssignmentId(null);
//       const isRunning = await Location.hasStartedLocationUpdatesAsync(
//          BACKGROUND_LOCATION_TASK,
//       );
//       if (isRunning) {
//          await Location.stopLocationUpdatesAsync(BACKGROUND_LOCATION_TASK);
//          console.log('[Tracking] Tracking stopped');
//       }
//       setIsTracking(false);
//    };

//    useEffect(() => {
//       if (assignmentId) {
//          startTracking();
//       } else {
//          stopTracking();
//       }
//       return () => {
//          stopTracking();
//       };
//    }, [assignmentId]);
// };

import { useEffect, useRef } from 'react';
import * as Location from 'expo-location';
import { BACKGROUND_LOCATION_TASK, setActiveAssignmentId } from '../tasks/backgroundLocation';
import { useTrackingStore } from '../store/trackingStore';

export const useLocationTracking = (assignmentId: string | null): void => {
   const setIsTracking = useTrackingStore(s => s.setIsTracking);
   const setLastLocation = useTrackingStore(s => s.setLastLocation);
   const subscriberRef = useRef<Location.LocationSubscription | null>(null);  // ← add

   const startTracking = async () => {
      console.log('[Tracking] Starting...');
      setActiveAssignmentId(assignmentId);

      const { status } = await Location.requestBackgroundPermissionsAsync();
      console.log('[Tracking] Permission status:', status);
      if (status !== 'granted') {
         console.warn('[Tracking] Background permission denied');
         setIsTracking(false);
         return;
      }

      const isAlreadyRunning = await Location.hasStartedLocationUpdatesAsync(
         BACKGROUND_LOCATION_TASK,
      );
      if (!isAlreadyRunning) {
         await Location.startLocationUpdatesAsync(BACKGROUND_LOCATION_TASK, {
            accuracy: Location.Accuracy.High,
            timeInterval: 5_000,
            distanceInterval: 0,
            showsBackgroundLocationIndicator: true,
            foregroundService: {
               notificationTitle: 'Tracking active',
               notificationBody: 'GPS running — your route is being recorded.',
               notificationColor: '#4F46E5',
            },
         });
      }

      // ← ADD: foreground subscriber to keep store updated in UI context
      subscriberRef.current = await Location.watchPositionAsync(
         { accuracy: Location.Accuracy.High, timeInterval: 5_000, distanceInterval: 0 },
         (location) => {
            setLastLocation(location);
         },
      );

      setIsTracking(true);
      console.log('[Tracking] Background tracking started ✅');
   };

   const stopTracking = async () => {
      setActiveAssignmentId(null);

      // ← ADD: remove foreground subscriber
      subscriberRef.current?.remove();
      subscriberRef.current = null;

      const isRunning = await Location.hasStartedLocationUpdatesAsync(
         BACKGROUND_LOCATION_TASK,
      );
      if (isRunning) {
         await Location.stopLocationUpdatesAsync(BACKGROUND_LOCATION_TASK);
         console.log('[Tracking] Tracking stopped');
      }
      setIsTracking(false);
   };

   useEffect(() => {
      if (assignmentId) {
         startTracking();
      } else {
         stopTracking();
      }
      return () => {
         stopTracking();
      };
   }, [assignmentId]);
};