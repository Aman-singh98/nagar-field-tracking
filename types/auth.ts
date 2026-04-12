// types/auth.ts

export interface User {
   _id: string;
   name: string;
   email: string;
   role: 'admin' | 'manager' | 'employee';
   companyId: string;
   isActive: boolean;
   lastLoginAt: string;
}

export interface LoginPayload {
   email: string;
   password: string;
}

export interface AuthResponse {
   user: User;
   accessToken: string;
}

export interface AuthState {
   user: User | null;
   accessToken: string | null;
   isAuthenticated: boolean;
   isLoading: boolean;
   login: (payload: LoginPayload) => Promise<void>;
   logout: () => Promise<void>;
   restoreSession: () => Promise<void>;
}
