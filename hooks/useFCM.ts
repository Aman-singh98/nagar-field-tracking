/**
 * @file hooks/useFCM.ts
 * @description Firebase Cloud Messaging hook for React Native. (F072)
 *
 * Responsibilities:
 *  - Requests notification permission on mount
 *  - Gets FCM token and registers it with the backend
 *  - Handles foreground notifications (shows in-app banner)
 *  - Handles background/quit notifications (opens alert panel on tap)
 *
 * Usage:
 *   useFCM(); // mount once in _layout.tsx after login
 */

import { useEffect } from 'react';
import messaging from '@react-native-firebase/messaging';
import { Alert, Platform } from 'react-native';
import client from '../api/client';

/**
 * Registers FCM token with the backend.
 */
const registerTokenWithBackend = async (token: string): Promise<void> => {
   try {
      await client.post('/users/fcm-token', { fcmToken: token });
      console.log('[FCM] Token registered with backend');
   } catch (err) {
      console.warn('[FCM] Failed to register token:', err);
   }
};

/**
 * Requests notification permission and registers FCM token.
 * Handles foreground and background notification events.
 */
export const useFCM = (): void => {
   useEffect(() => {
      let unsubscribeForeground: (() => void) | null = null;

      const setup = async () => {
         if (Platform.OS === 'web') return;

         // ── Step 1: Request permission ─────────────────────────────────────
         const authStatus = await messaging().requestPermission();
         const enabled =
            authStatus === messaging.AuthorizationStatus.AUTHORIZED ||
            authStatus === messaging.AuthorizationStatus.PROVISIONAL;

         if (!enabled) {
            console.warn('[FCM] Notification permission denied');
            return;
         }

         // ── Step 2: Get FCM token ──────────────────────────────────────────
         const token = await messaging().getToken();
         if (token) {
            await registerTokenWithBackend(token);
         }

         // ── Step 3: Token refresh listener ────────────────────────────────
         messaging().onTokenRefresh(async (newToken) => {
            await registerTokenWithBackend(newToken);
         });

         // ── Step 4: Foreground notification handler ────────────────────────
         // App is open and in foreground — show in-app alert banner
         unsubscribeForeground = messaging().onMessage(async (remoteMessage) => {
            const title = remoteMessage.notification?.title ?? 'Alert';
            const body = remoteMessage.notification?.body ?? '';

            console.log('[FCM] Foreground notification:', title, body);

            // Show native alert banner
            Alert.alert(title, body, [{ text: 'OK' }]);
         });

         // ── Step 5: Background notification tap handler ────────────────────
         // App opened from background by tapping notification
         messaging().onNotificationOpenedApp((remoteMessage) => {
            console.log('[FCM] Opened from background:', remoteMessage.data);
            // Future: navigate to alerts panel
            // router.push('/alerts');
         });

         // ── Step 6: Quit state notification handler ────────────────────────
         // App was closed, opened via notification tap
         messaging()
            .getInitialNotification()
            .then((remoteMessage) => {
               if (remoteMessage) {
                  console.log('[FCM] Opened from quit state:', remoteMessage.data);
                  // Future: navigate to alerts panel
               }
            });
      };

      setup();

      return () => {
         unsubscribeForeground?.();
      };
   }, []);
};
