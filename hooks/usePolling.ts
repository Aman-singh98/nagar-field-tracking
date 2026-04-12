import { useEffect, useRef, useCallback } from 'react';
import { AppState, AppStateStatus } from 'react-native';

/**
 * Runs `callback` immediately and then every `intervalMs` milliseconds.
 * Automatically pauses when the app goes to background to save battery.
 *
 * @param callback  The async function to call on each tick
 * @param intervalMs  Polling interval in ms (default 30 000)
 * @param enabled   Set to false to pause polling without unmounting
 */
export const usePolling = (
   callback: () => Promise<void> | void,
   intervalMs: number = 30_000,
   enabled: boolean = true,
): void => {
   // Keep a stable ref so we never capture a stale closure
   const callbackRef = useRef(callback);
   useEffect(() => {
      callbackRef.current = callback;
   }, [callback]);

   const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

   const startPolling = useCallback(() => {
      if (intervalRef.current) return; // already running
      callbackRef.current(); // immediate first call
      intervalRef.current = setInterval(() => {
         callbackRef.current();
      }, intervalMs);
   }, [intervalMs]);

   const stopPolling = useCallback(() => {
      if (intervalRef.current) {
         clearInterval(intervalRef.current);
         intervalRef.current = null;
      }
   }, []);

   // Pause when app goes to background, resume when active
   useEffect(() => {
      const handleAppState = (nextState: AppStateStatus) => {
         if (nextState === 'active' && enabled) {
            startPolling();
         } else {
            stopPolling();
         }
      };

      const subscription = AppState.addEventListener('change', handleAppState);
      return () => subscription.remove();
   }, [enabled, startPolling, stopPolling]);

   // Start / stop based on `enabled` flag
   useEffect(() => {
      if (enabled) {
         startPolling();
      } else {
         stopPolling();
      }
      return stopPolling; // cleanup on unmount
   }, [enabled, startPolling, stopPolling]);
};
