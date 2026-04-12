import client from './client';
import { AuthResponse, LoginPayload } from '../types/auth';

/**
 * Authenticates user with email + password.
 * POST /api/v1/auth/login
 */
export const loginApi = async (payload: LoginPayload): Promise<AuthResponse> => {
   const response = await client.post<AuthResponse>('/auth/login', payload);
   return response.data;
};

/**
 * Logs out the current user.
 * POST /api/v1/auth/logout
 */
export const logoutApi = async (): Promise<void> => {
   await client.post('/auth/logout');
};

/**
 * Refreshes access token using HttpOnly cookie.
 * POST /api/v1/auth/refresh
 */
export const refreshTokenApi = async (userId: string): Promise<string> => {
   const response = await client.post<{ data: { accessToken: string } }>('/auth/refresh', { userId });
   return response.data.data.accessToken;
};
