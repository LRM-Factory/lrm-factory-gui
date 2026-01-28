import { Injectable } from '@angular/core';
import { NgbModal, NgbModalRef } from '@ng-bootstrap/ng-bootstrap';
import { DEFAULT_ERROR_MSG } from '../../core/message/message.constant';
import { HttpErrorResponse } from '@angular/common/http';
import { ErrorModalComponent } from './error-modal/error-modal.component';
import { extractErrorMsg } from '../../core/utils/http.utils';
import { SimpleConfirmModalComponent } from './simple-confirm-modal/simple-confirm-modal.component';
import { Observable } from 'rxjs';
import { UploadFileModalComponent } from './upload-file-modal/upload-file-modal.component';
import { GraphDBRepositorySelectionComponent } from './graphdb-repository-selection/graphdb-repository-selection.component';

@Injectable({ providedIn: 'root' })
export class ModalService {
  constructor(private readonly ngbModal: NgbModal) {}

  /**
   * Generates a confirmation modal
   *
   * @param confirmationMsg the message to show in the confirmation modal
   * @param action the action to trigger after confirmation
   */
  confirm(confirmationMsg: string, action: () => Observable<unknown>): NgbModalRef {
    const modalInstance: NgbModalRef = this.ngbModal.open(SimpleConfirmModalComponent);

    modalInstance.componentInstance.confirmationMessage = confirmationMsg;
    modalInstance.componentInstance.action = action;

    return modalInstance;
  }

  /**
   * Generates a basic error modal
   *
   * @param errorMsg the main message
   * @param err complementary error object
   */
  error(
    errorMsg: string = DEFAULT_ERROR_MSG,
    err?: Error | HttpErrorResponse | string
  ): NgbModalRef {
    const modalInstance: NgbModalRef = this.ngbModal.open(ErrorModalComponent);

    modalInstance.componentInstance.errorMessage = errorMsg;
    modalInstance.componentInstance.secondaryMsg = extractErrorMsg(err);

    return modalInstance;
  }

  /**
   * Generates an upload file Modal
   *
   * @param modalDefinition the upload file definition
   */
  uploadFile(modalDefinition: Partial<UploadFileModalComponent>): NgbModalRef {
    const modalInstance: NgbModalRef = this.ngbModal.open(UploadFileModalComponent);

    modalInstance.componentInstance.projectId = modalDefinition.projectId;
    modalInstance.componentInstance.storageObjectType = modalDefinition.storageObjectType;
    modalInstance.componentInstance.action = modalDefinition.action;
    modalInstance.componentInstance.selectDirectory = modalDefinition.selectDirectory;

    return modalInstance;
  }

  selectGraphDBRepository(): NgbModalRef {
    return this.ngbModal.open(GraphDBRepositorySelectionComponent, {
      centered: true,
      size: 'lg',
      backdrop: 'static',
      keyboard: false
    });
  }
}
