// utils/mapUtils.ts
// Utility functions for map-related features.
// openDirections uses Google Maps on Android, Apple Maps on iOS.

import { Linking, Platform } from 'react-native';

/**
 * Opens Google Maps (Android) or Apple Maps (iOS) with directions
 * to the given destination. Falls back to Google Maps web if no app found.
 */
export const openDirections = async (
   destLat: number,
   destLng: number,
   label: string,
): Promise<void> => {
   const googleNative = `google.navigation:q=${destLat},${destLng}`;
   const googleFallback = `https://www.google.com/maps/dir/?api=1&destination=${destLat},${destLng}`;
   const appleUrl = `maps://?daddr=${destLat},${destLng}&q=${encodeURIComponent(label)}`;

   try {
      if (Platform.OS === 'android') {
         const canOpen = await Linking.canOpenURL(googleNative);
         await Linking.openURL(canOpen ? googleNative : googleFallback);
      } else {
         const canOpenApple = await Linking.canOpenURL(appleUrl);
         await Linking.openURL(canOpenApple ? appleUrl : googleFallback);
      }
   } catch {
      await Linking.openURL(googleFallback);
   }
};

/** 19200000ms → "5h 20min" */
export const formatDuration = (ms: number): string => {
   const mins = Math.floor(ms / 60_000);
   const hours = Math.floor(mins / 60);
   const rem = mins % 60;
   if (hours === 0) return `${rem}min`;
   if (rem === 0) return `${hours}h`;
   return `${hours}h ${rem}min`;
};

/** 38.4 → "38.4 km" */
export const formatDistance = (km: number): string => `${km.toFixed(1)} km`;
