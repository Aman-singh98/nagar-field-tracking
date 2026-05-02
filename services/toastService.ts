// services/toastService.ts
// SRP: Centralized toast/notification service.
//      Components subscribe via a callback. One source of truth for in-app toasts.

type ToastType = 'success' | 'error' | 'info' | 'warning';

export interface ToastOptions {
   type: ToastType;
   message: string;
   duration?: number; // ms, default 3000
}

type ToastListener = (options: ToastOptions) => void;

class ToastService {
   private listeners: Set<ToastListener> = new Set();

   show(options: ToastOptions): void {
      this.listeners.forEach((listener) => listener(options));
   }

   subscribe(listener: ToastListener): () => void {
      this.listeners.add(listener);
      return () => this.listeners.delete(listener);
   }
}

export const toastService = new ToastService();
