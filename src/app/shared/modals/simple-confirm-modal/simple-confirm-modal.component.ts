import { Component } from '@angular/core';
import { NgbActiveModal, NgbModalModule } from '@ng-bootstrap/ng-bootstrap';
import { finalize, Observable, of } from 'rxjs';

@Component({
  selector: 'lrm-simple-confirm-modal',
  standalone: true,
  imports: [NgbModalModule],
  templateUrl: './simple-confirm-modal.component.html'
})
export class SimpleConfirmModalComponent {
  confirmationMessage = '';
  action: () => Observable<unknown> = () => of();

  constructor(public readonly modal: NgbActiveModal) {}

  performAction(): void {
    this.action()
      .pipe(
        finalize(() => {
          this.modal.dismiss('Action done');
        })
      )
      .subscribe();
  }
}
