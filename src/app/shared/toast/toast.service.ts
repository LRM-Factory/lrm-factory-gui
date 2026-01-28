import { Injectable } from '@angular/core';
import { ToastInfo } from './toast-info';

@Injectable({ providedIn: 'root' })
export class ToastService {
  private defaultDelay = 5000;
  private toasts: ToastInfo[] = [];

  getToasts(): ToastInfo[] {
    return this.toasts;
  }

  getDefaultDelay(): number {
    return this.defaultDelay;
  }

  success(body: string, header = ''): void {
    this.toasts.push({
      body,
      header,
      delay: this.getDefaultDelay(),
      className: 'bg-success text-light'
    });
  }

  error(body: string, header = ''): void {
    this.toasts.push({
      body,
      header,
      delay: this.getDefaultDelay(),
      className: 'bg-danger text-light'
    });
  }

  show(body: string, header = ''): void {
    this.toasts.push({ body, header, delay: this.getDefaultDelay() });
  }

  hide(toast: ToastInfo): void {
    this.toasts = this.toasts.filter(t => t != toast);
  }
}
