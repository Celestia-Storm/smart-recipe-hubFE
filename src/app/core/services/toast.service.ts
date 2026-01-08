import { Injectable } from '@angular/core';
import { BehaviorSubject } from 'rxjs';

export type ToastVariant = 'success' | 'error' | 'info' | 'warning';

export interface ToastMessage {
  id: string;
  title?: string;
  message: string;
  variant: ToastVariant;
  delay?: number;
}

@Injectable({ providedIn: 'root' })
export class ToastService {
  private toastsSubject = new BehaviorSubject<ToastMessage[]>([]);
  readonly toasts$ = this.toastsSubject.asObservable();

  show(message: string, options: Partial<ToastMessage> = {}): void {
    const id = typeof crypto !== 'undefined' && 'randomUUID' in crypto
      ? crypto.randomUUID()
      : `${Date.now()}-${Math.random().toString(16).slice(2)}`;

    const toast: ToastMessage = {
      id,
      message,
      variant: options.variant ?? 'info',
      title: options.title,
      delay: options.delay ?? 4000
    };

    this.toastsSubject.next([...this.toastsSubject.value, toast]);

    if (toast.delay && toast.delay > 0) {
      window.setTimeout(() => this.dismiss(id), toast.delay);
    }
  }

  success(message: string, title = 'Success'): void {
    this.show(message, { variant: 'success', title });
  }

  error(message: string, title = 'Something went wrong'): void {
    this.show(message, { variant: 'error', title, delay: 6000 });
  }

  info(message: string, title = 'FYI'): void {
    this.show(message, { variant: 'info', title });
  }

  warning(message: string, title = 'Heads up'): void {
    this.show(message, { variant: 'warning', title });
  }

  dismiss(id: string): void {
    this.toastsSubject.next(this.toastsSubject.value.filter((toast) => toast.id !== id));
  }

  clear(): void {
    this.toastsSubject.next([]);
  }
}
