import { Injectable, signal } from '@angular/core';
import { HttpErrorResponse } from '@angular/common/http';

export type ToastType = 'success' | 'error' | 'info';

export interface ToastItem {
  id: string;
  message: string;
  type: ToastType;
}

@Injectable({ providedIn: 'root' })
export class ToastService {
  private _toasts = signal<ToastItem[]>([]);
  readonly toasts = this._toasts.asReadonly();

  success(message: string) { this.push(message, 'success', 3500); }
  error  (message: string) { this.push(message, 'error',   5000); }
  info   (message: string) { this.push(message, 'info',    3500); }

  dismiss(id: string) {
    this._toasts.update(arr => arr.filter(t => t.id !== id));
  }

  private push(message: string, type: ToastType, duration: number) {
    const id = Math.random().toString(36).slice(2);
    this._toasts.update(arr => [...arr, { id, message, type }]);
    if (duration > 0) {
      setTimeout(() => this.dismiss(id), duration);
    }
  }

  static extractMessage(err: unknown): string {
    if (err instanceof HttpErrorResponse) {
      const body = err.error;
      if (body && typeof body === 'object') {
        if (body.fieldErrors) {
          const first = Object.entries(body.fieldErrors)[0];
          if (first) return `${first[0]}: ${first[1]}`;
        }
        if (body.message) return body.message;
        if (body.error)   return body.error;
      }
      if (err.status === 0)   return 'Cannot reach the server. Is the backend running?';
      if (err.status === 401) return 'Authentication required';
      if (err.status === 403) return 'You do not have permission to do that';
      return err.message || 'Request failed';
    }
    if (err instanceof Error) return err.message;
    return 'An unexpected error occurred';
  }
}
