import { Component } from '@angular/core';
import { NgbActiveModal } from '@ng-bootstrap/ng-bootstrap';
import { DEFAULT_ERROR_MSG } from '../../../core/message/message.constant';
import { JsonPipe } from '@angular/common';

@Component({
  selector: 'lrm-error-modal',
  standalone: true,
  imports: [JsonPipe],
  templateUrl: './error-modal.component.html',
  styleUrl: './error-modal.component.scss'
})
export class ErrorModalComponent {
  errorMessage: string = DEFAULT_ERROR_MSG;
  secondaryMsg?: string;
  constructor(public readonly modal: NgbActiveModal) {}
}
