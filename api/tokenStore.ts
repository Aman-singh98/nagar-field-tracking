// Tiny standalone module — no imports from the rest of the app.
// Breaks the circular dependency:  client ← authStore → api/auth → client
//
// authStore calls setToken() after login / restoreSession.
// The Axios interceptor in client.ts calls getToken() on every request.
// Both sides import THIS file, which has no dependencies on either of them.

let _token: string | null = null;

export const setToken = (token: string | null): void => {
   _token = token;
};

export const getToken = (): string | null => _token;
