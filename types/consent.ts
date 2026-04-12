export interface ConsentState {
   hasConsented: boolean;        // user tapped "I Agree"
   consentVersion: string;       // bump this when policy changes → re-prompt
   consentTimestamp: string | null; // ISO string
   isLoading: boolean;
   giveConsent: () => Promise<void>;
   checkConsent: () => Promise<void>;
}
