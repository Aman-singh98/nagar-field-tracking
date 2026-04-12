// store/consentStore.ts
// Play Store requirement: explicit user consent before any location tracking.
// Consent is versioned — bumping CONSENT_VERSION forces a re-prompt on update.

import { create } from 'zustand';
import { Platform } from 'react-native';
import * as SecureStore from 'expo-secure-store';
import { ConsentState } from '../types/consent';

export const CONSENT_VERSION = '1.0';

const CONSENT_KEY = 'nagar_consent_given';
const VERSION_KEY = 'nagar_consent_version';
const TIMESTAMP_KEY = 'nagar_consent_timestamp';

// ─── Cross-platform storage ───────────────────────────────────────────────────
const storage = {
   get: async (key: string): Promise<string | null> => {
      if (Platform.OS === 'web') return localStorage.getItem(key);
      return SecureStore.getItemAsync(key);
   },
   set: async (key: string, value: string): Promise<void> => {
      if (Platform.OS === 'web') { localStorage.setItem(key, value); return; }
      await SecureStore.setItemAsync(key, value);
   },
};

export const useConsentStore = create<ConsentState>((set) => ({
   hasConsented: false,
   consentVersion: '',
   consentTimestamp: null,
   isLoading: true,

   // Called on app boot — reads persisted consent
   checkConsent: async () => {
      try {
         const given = await storage.get(CONSENT_KEY);
         const version = await storage.get(VERSION_KEY);
         const ts = await storage.get(TIMESTAMP_KEY);

         // Valid only if consent was given AND it matches the current policy version
         const valid = given === 'true' && version === CONSENT_VERSION;

         set({
            hasConsented: valid,
            consentVersion: version ?? '',
            consentTimestamp: ts,
            isLoading: false,
         });
      } catch {
         set({ hasConsented: false, isLoading: false });
      }
   },

   // Called when user taps "I Agree"
   giveConsent: async () => {
      const ts = new Date().toISOString();
      await storage.set(CONSENT_KEY, 'true');
      await storage.set(VERSION_KEY, CONSENT_VERSION);
      await storage.set(TIMESTAMP_KEY, ts);
      set({ hasConsented: true, consentVersion: CONSENT_VERSION, consentTimestamp: ts });
   },
}));
