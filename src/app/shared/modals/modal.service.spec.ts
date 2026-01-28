import { ModalService } from './modal.service';
import { TestBed } from '@angular/core/testing';
import { NgbModal, NgbModalModule, NgbModalRef } from '@ng-bootstrap/ng-bootstrap';
import { HttpErrorResponse } from '@angular/common/http';
import { provideHttpClientTesting } from '@angular/common/http/testing';
import { provideHttpClient } from '@angular/common/http';
import { SimpleConfirmModalComponent } from './simple-confirm-modal/simple-confirm-modal.component';
import { ErrorModalComponent } from './error-modal/error-modal.component';
import { StorageObjectType } from '../../core/model/storage/storage-object-type';
import { mockService } from '../../../testing/utils/test.utils';
import { StorageObjectService } from '../../core/service/storage-object.service';
import { GraphDBRepositorySelectionComponent } from './graphdb-repository-selection/graphdb-repository-selection.component';
import { of } from 'rxjs';

describe('Test modalService', () => {
  let service: ModalService;

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [NgbModalModule],
      providers: [
        provideHttpClient(),
        provideHttpClientTesting(),
        ModalService,
        NgbModal,
        mockService(StorageObjectService, 'StorageObjectService')
      ]
    });
    service = TestBed.inject(ModalService);
  });

  it('Should instantiate the service', () => {
    expect(service).toBeTruthy();
  });

  describe('Test confirm modal', () => {
    it('should create the confirmation modal', () => {
      // Given a confirmation message and a callback
      const confirmationMessage = 'Confirmation message';
      const cb = () => of('My callback');

      // When calling confirm
      const modal = service.confirm(confirmationMessage, cb);

      // Then the modalRef should be instantiated
      expect(modal.componentInstance instanceof SimpleConfirmModalComponent).toBeTrue();
      expect(modal.componentInstance.confirmationMessage).toEqual(confirmationMessage);
      expect(modal.componentInstance.action).toBe(cb);
    });
  });

  describe('Test error modal', () => {
    it('should create the error modal', () => {
      // Given an error message, an error
      const errorMsg = 'Error message';
      const error: HttpErrorResponse = { message: 'My error' } as HttpErrorResponse;

      // When calling the error method
      const modal = service.error(errorMsg, error);

      // Then it should set the modal properties
      expect(modal.componentInstance instanceof ErrorModalComponent).toBeTrue();
      expect(modal.componentInstance.errorMessage).toEqual(errorMsg);
      expect(modal.componentInstance.secondaryMsg).toEqual('My error');
    });
    it('should create the error modal and set the string message', () => {
      // Given an error message, an error in string format
      const errorMsg = 'Error message';
      const error = 'My error';

      // When calling the error method
      const modal = service.error(errorMsg, error);

      // Then it should set the modal properties
      expect(modal.componentInstance instanceof ErrorModalComponent).toBeTrue();
      expect(modal.componentInstance.errorMessage).toEqual(errorMsg);
      expect(modal.componentInstance.secondaryMsg).toEqual('My error');
    });
    it('should create the error modal without the complementary message', () => {
      // Given an error message, an error undefined
      const errorMsg = 'Error message';
      const error = undefined;

      // When calling the error method
      const modal = service.error(errorMsg, error);

      // Then it should set the modal properties without secondaryMessage
      expect(modal.componentInstance instanceof ErrorModalComponent).toBeTrue();
      expect(modal.componentInstance.errorMessage).toEqual(errorMsg);
      expect(modal.componentInstance.secondaryMsg).toBeUndefined();
    });
  });

  describe('Test uploadFile modal', () => {
    it('should create the upload file  modal', () => {
      // Given the following modal properties
      const cb = () => of(undefined);
      const modalDefinition = {
        projectId: 'projectId',
        storageObjectType: StorageObjectType.SOURCES,
        action: cb
      };

      // When calling the uploadFile method
      const modal: NgbModalRef = service.uploadFile(modalDefinition);

      // It should instantiate the modal with the given properties
      expect(modal.componentInstance.projectId).toEqual('projectId');
      expect(modal.componentInstance.storageObjectType).toEqual(StorageObjectType.SOURCES);
      expect(modal.componentInstance.action).toEqual(cb);
    });
  });

  describe('Test selectGraphDBRepository modal', () => {
    it('should open GraphDBRepositorySelectionComponent with correct modal options when selectGraphDBRepository is called', () => {
      // When
      const modal: NgbModalRef = service.selectGraphDBRepository();

      // Then
      expect(modal.componentInstance instanceof GraphDBRepositorySelectionComponent).toBeTrue();
    });
  });
});
