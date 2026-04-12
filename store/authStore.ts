import { create } from 'zustand';
import { Platform } from 'react-native';
import * as SecureStore from 'expo-secure-store';
import { AuthState, LoginPayload } from '../types/auth';
import { loginApi, logoutApi } from '../api/auth';
import { setToken } from '../api/tokenStore';

const TOKEN_KEY = 'accessToken';
const USER_KEY = 'authUser';

// ─── Cross-platform storage ───────────────────────────────────────────────────
const storage = {
   getItem: async (key: string): Promise<string | null> => {
      if (Platform.OS === 'web') return localStorage.getItem(key);
      return SecureStore.getItemAsync(key);
   },
   setItem: async (key: string, value: string): Promise<void> => {
      if (Platform.OS === 'web') { localStorage.setItem(key, value); return; }
      await SecureStore.setItemAsync(key, value);
   },
   deleteItem: async (key: string): Promise<void> => {
      if (Platform.OS === 'web') { localStorage.removeItem(key); return; }
      await SecureStore.deleteItemAsync(key);
   },
};

const useAuthStore = create<AuthState>((set) => ({
   user: null,
   accessToken: null,
   isAuthenticated: false,
   isLoading: true,

   // ─── Login ────────────────────────────────────────────────────────────────
   login: async (payload: LoginPayload) => {
      const { user, accessToken } = await loginApi(payload);
      await storage.setItem(TOKEN_KEY, accessToken);
      await storage.setItem(USER_KEY, JSON.stringify(user));
      setToken(accessToken);                                   // ← tokenStore
      set({ user, accessToken, isAuthenticated: true });
   },

   // ─── Logout ───────────────────────────────────────────────────────────────
   logout: async () => {
      try { await logoutApi(); } catch { /* best-effort */ }
      finally {
         await storage.deleteItem(TOKEN_KEY);
         await storage.deleteItem(USER_KEY);
         setToken(null);                                       // ← tokenStore
         set({ user: null, accessToken: null, isAuthenticated: false });
      }
   },

   // ─── Restore Session ──────────────────────────────────────────────────────
   // On web: page refresh wipes JS memory but localStorage keeps the token.
   // restoreSession reads it back and calls setToken() so the interceptor
   // gets it before any API call fires.
   restoreSession: async () => {
      try {
         const token = await storage.getItem(TOKEN_KEY);
         const userJson = await storage.getItem(USER_KEY);
         if (token && userJson) {
            const user = JSON.parse(userJson);
            setToken(token);                                   // ← tokenStore
            set({ user, accessToken: token, isAuthenticated: true, isLoading: false });
         } else {
            set({ isLoading: false });
         }
      } catch {
         await storage.deleteItem(TOKEN_KEY);
         await storage.deleteItem(USER_KEY);
         set({ isLoading: false });
      }
   },
}));

export default useAuthStore;
