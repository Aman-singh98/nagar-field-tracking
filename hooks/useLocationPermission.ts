// hooks/useLocationPermission.ts
// Wraps expo-location permission into a clean state machine.
// Used by AssignmentListScreen (tracking indicator) and the permission gate.

import { useState, useEffect, useCallback } from 'react';
import * as Location from 'expo-location';
import { Platform } from 'react-native';
import { LocationPermissionStatus } from '../types/permission';

export const useLocationPermission = () => {
   const [status, setStatus] = useState<LocationPermissionStatus>('checking');

   const toStatus = (raw: Location.PermissionStatus): LocationPermissionStatus => {
      switch (raw) {
         case Location.PermissionStatus.GRANTED: return 'granted';
         case Location.PermissionStatus.DENIED: return 'denied';
         // expo-location uses DENIED for both "denied" and "blocked" on Android.
         // On iOS, we can read canAskAgain to distinguish.
         default: return 'undetermined';
      }
   };

   const recheckPermission = useCallback(async () => {
      if (Platform.OS === 'web') { setStatus('granted'); return; }
      setStatus('checking');
      try {
         const { status: raw, canAskAgain } = await Location.getForegroundPermissionsAsync();
         if (raw === Location.PermissionStatus.DENIED && !canAskAgain) {
            setStatus('blocked');
         } else {
            setStatus(toStatus(raw));
         }
      } catch {
         setStatus('undetermined');
      }
   }, []);

   const requestPermission = useCallback(async () => {
      if (Platform.OS === 'web') { setStatus('granted'); return; }
      setStatus('checking');
      try {
         const { status: raw, canAskAgain } = await Location.requestForegroundPermissionsAsync();
         if (raw === Location.PermissionStatus.DENIED && !canAskAgain) {
            setStatus('blocked');
         } else {
            setStatus(toStatus(raw));
         }
      } catch {
         setStatus('denied');
      }
   }, []);

   // Check on mount
   useEffect(() => {
      recheckPermission();
   }, [recheckPermission]);

   return { status, requestPermission, recheckPermission };
};
