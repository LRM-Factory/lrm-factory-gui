import { Component } from '@angular/core';
import { NgbToast } from '@ng-bootstrap/ng-bootstrap';
import { ToastService } from '../toast.service';
import { ToastInfo } from '../toast-info';

@Component({
  selector: 'lrm-toasts',
  standalone: true,
  imports: [NgbToast],
  templateUrl: './toasts.component.html',
  styleUrl: './toasts.component.scss'
})
export class ToastsComponent {
  get toasts(): ToastInfo[] {
    return this.toastService.getToasts();
  }

  get defaultDelay(): number {
    return this.toastService.getDefaultDelay();
  }

  constructor(private readonly toastService: ToastService) {}

  hide(toast: ToastInfo): void {
    this.toastService.hide(toast);
  }
}
