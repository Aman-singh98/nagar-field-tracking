// api/client.ts
import axios, { AxiosInstance, AxiosError, InternalAxiosRequestConfig } from 'axios';
import { ApiError } from '../types/api';
import { getToken } from './tokenStore';

export const BASE_URL = process.env.EXPO_PUBLIC_API_BASE_URL ?? 'http://192.168.1.100:3000/api';

const client: AxiosInstance = axios.create({
   baseURL: BASE_URL,
   timeout: 10_000,
   headers: {
      'Content-Type': 'application/json',
      Accept: 'application/json',
   },
});

// ── Request interceptor ────────────────────────────────────────────────────
// Reads token from tokenStore — a zero-dependency module that both
// authStore and client.ts can import without circular references.
// Works on web and native, survives page refresh and hot reload.
client.interceptors.request.use(
   (config: InternalAxiosRequestConfig) => {
      const token = getToken();
      if (token) {
         config.headers.Authorization = `Bearer ${token}`;
      }
      return config;
   },
   (error: AxiosError) => Promise.reject(error),
);

// ── Response interceptor: normalise errors ─────────────────────────────────
client.interceptors.response.use(
   (response) => response,
   (error: AxiosError) => {
      const data = error.response?.data as { message?: string } | undefined;
      const apiError: ApiError = {
         message: data?.message ?? error.message ?? 'Something went wrong',
         status: error.response?.status ?? 0,
         code: error.code,
      };
      return Promise.reject(apiError);
   },
);

export default client;
