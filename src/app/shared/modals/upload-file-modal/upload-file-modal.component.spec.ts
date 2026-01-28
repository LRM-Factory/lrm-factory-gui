import { UploadFileModalComponent } from './upload-file-modal.component';
import { ComponentFixture, TestBed, waitForAsync } from '@angular/core/testing';
import { NgbActiveModal, NgbModalModule, NgbProgressbar } from '@ng-bootstrap/ng-bootstrap';
import { UploadService } from './upload.service';
import { mockService } from '../../../../testing/utils/test.utils';
import { StorageObjectService } from '../../../core/service/storage-object.service';
import { BehaviorSubject, of, Subscription, throwError } from 'rxjs';
import { StorageObjectType } from '../../../core/model/storage/storage-object-type';
import { HttpErrorResponse, HttpEvent, HttpEventType } from '@angular/common/http';
import { NgIf } from '@angular/common';
import { By } from '@angular/platform-browser';
import { ToastService } from '../../toast/toast.service';
import {
  TOAST_FILE_UPLOAD_ERROR_MSG,
  TOAST_FILE_UPLOAD_SUCCESS_MSG
} from '../../../core/message/message.constant';
import { ModalService } from '../modal.service';
import { FileUpload } from './file-upload';
import { FileUploadStatus } from './file-upload-status';

describe('SimpleConfirmModalComponent', () => {
  let component: UploadFileModalComponent;
  let fixture: ComponentFixture<UploadFileModalComponent>;

  let uploadService: jasmine.SpyObj<UploadService>;
  let storageObjectService: jasmine.SpyObj<StorageObjectService>;
  let toastService: jasmine.SpyObj<ToastService>;
  let modalService: jasmine.SpyObj<ModalService>;

  let uploadEventSubject: BehaviorSubject<HttpEvent<unknown>>;

  let ngbActiveModal: NgbActiveModal;

  let fileUpload1: FileUpload;
  let fileUpload2: FileUpload;
  let fileUploads: FileUpload[];

  beforeEach(() => {
    fileUpload1 = new FileUpload(new File(['File1'], 'file1.txt'));
    fileUpload2 = new FileUpload(new File(['File2'], 'file2.txt'));
    fileUploads = [fileUpload1, fileUpload2];
  });

  beforeEach(() => {
    uploadEventSubject = new BehaviorSubject<HttpEvent<unknown>>({ type: HttpEventType.Sent });
  });

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [NgbModalModule, UploadFileModalComponent, NgbProgressbar, NgIf],
      providers: [
        NgbActiveModal,
        mockService(UploadService, 'UploadService', ['uploadFile']),
        mockService(StorageObjectService, 'StorageObjectService', ['presignedObjectUrl']),
        mockService(ToastService, 'ToastService', ['success', 'error']),
        mockService(ModalService, 'ModalService', ['error'])
      ]
    });

    fixture = TestBed.createComponent(UploadFileModalComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();

    uploadService = TestBed.inject<UploadService>(UploadService) as jasmine.SpyObj<UploadService>;
    storageObjectService = TestBed.inject<StorageObjectService>(
      StorageObjectService
    ) as jasmine.SpyObj<StorageObjectService>;
    toastService = TestBed.inject(ToastService) as jasmine.SpyObj<ToastService>;
    modalService = TestBed.inject(ModalService) as jasmine.SpyObj<ModalService>;
    ngbActiveModal = TestBed.inject(NgbActiveModal);
  });

  afterEach(() => {
    fixture.destroy();
    uploadEventSubject.complete();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  describe('Test uploadFile', () => {
    it('should upload file and remove it from the list', waitForAsync(() => {
      component.fileUploads = fileUploads;
      expect(component.fileUploads).toHaveSize(2);

      storageObjectService.presignedObjectUrl.and.returnValue(of({ url: 'http://localhost' }));
      uploadService.uploadFile.and.returnValue(uploadEventSubject);

      spyOn(ngbActiveModal, 'dismiss');

      component.projectId = 'a';
      component.storageObjectType = StorageObjectType.SOURCES;

      component.uploadFile(fileUpload1).subscribe();

      uploadEventSubject.next({ type: HttpEventType.UploadProgress, loaded: 100, total: 100 });
      uploadEventSubject.complete();

      expect(uploadService.uploadFile).toHaveBeenCalledTimes(1);
      expect(component.fileUploads).toEqual([fileUpload2]);
      expect(ngbActiveModal.dismiss).not.toHaveBeenCalled();
    }));

    it('should handle errors', waitForAsync(() => {
      component.fileUploads = fileUploads;

      const error: HttpErrorResponse = {
        statusText: 'Error123',
        message: 'Error'
      } as HttpErrorResponse;
      storageObjectService.presignedObjectUrl.and.returnValue(throwError(() => error));
      uploadService.uploadFile.and.returnValue(uploadEventSubject);

      spyOn(ngbActiveModal, 'dismiss');

      component.projectId = 'a';
      component.storageObjectType = StorageObjectType.SOURCES;

      component.uploadFile(fileUpload1).subscribe();

      uploadEventSubject.next({ type: HttpEventType.UploadProgress, loaded: 100, total: 100 });
      uploadEventSubject.complete();

      expect(uploadService.uploadFile).toHaveBeenCalledTimes(0);
      expect(toastService.error).toHaveBeenCalledOnceWith(
        `ERROR at uploading file file1.txt: Status: Error123`
      );
      expect(fileUpload1.status).toEqual(FileUploadStatus.FAILED);
      expect(component.fileUploads).toHaveSize(2);
      expect(ngbActiveModal.dismiss).toHaveBeenCalledTimes(0);
    }));
  });

  it('should report upload progress', waitForAsync(() => {
    storageObjectService.presignedObjectUrl.and.returnValue(of({ url: 'http://localhost' }));
    uploadService.uploadFile.and.returnValue(uploadEventSubject);
    let progressBar = fixture.debugElement.query(By.directive(NgbProgressbar));
    expect(progressBar).toBeNull();

    const spyAction = jasmine.createSpy('spyAction');
    spyOn(ngbActiveModal, 'dismiss');

    component.action = () => {
      spyAction();
      return of({});
    };
    component.projectId = 'a';
    component.storageObjectType = StorageObjectType.SOURCES;
    component.fileUploads = fileUploads;

    component.uploadFile(fileUpload1).subscribe();
    fixture.detectChanges();

    fixture.debugElement.query(By.directive(NgbProgressbar));
    expect(progressBar).toBeNull();

    // After the first emission - it's a httpEvent of type ttpEventType.Sent
    uploadEventSubject.next({ type: HttpEventType.Sent });
    fixture.detectChanges();

    fixture.debugElement.query(By.directive(NgbProgressbar));
    expect(progressBar).toBeNull();

    // After the second emission - it's a now a httpEvent of type HttpEventType.UploadProgress
    uploadEventSubject.next({ type: HttpEventType.UploadProgress, loaded: 0, total: 100 });
    fixture.detectChanges();

    expect(fileUpload1.progress).toEqual(0);
    progressBar = fixture.debugElement.query(By.directive(NgbProgressbar));
    expect(progressBar.nativeElement.innerText).toEqual('0%');

    // Third emission, 79%
    uploadEventSubject.next({ type: HttpEventType.UploadProgress, loaded: 79, total: 100 });
    fixture.detectChanges();

    expect(fileUpload1.progress).toEqual(79);
    expect(progressBar.nativeElement.innerText).toEqual('79%');

    // Download complete, close the emission
    uploadEventSubject.complete();
    fixture.detectChanges();

    expect(storageObjectService.presignedObjectUrl).toHaveBeenCalledTimes(1);
    expect(uploadService.uploadFile).toHaveBeenCalledTimes(1);
    expect(modalService.error).toHaveBeenCalledTimes(0);
  }));

  it('should get an error if file is not selected', () => {
    component.uploadFile();
    expect(component.error).toBeTruthy();
  });
  describe('retryFile', () => {
    beforeEach(() => {
      fileUploads[0].status = FileUploadStatus.FAILED;
      fileUploads[1].status = FileUploadStatus.FAILED;
      component.fileUploads = fileUploads;
    });
    it('should retry the file upload if the fileQueueSubscription is not closed', () => {
      component.fileQueueSubscription = new Subscription();
      expect(component.fileQueueSubscription.closed).toBeFalse();

      spyOn(component, 'uploadFile').and.returnValue(of(undefined));
      spyOn(component, 'action').and.returnValue(of(undefined));
      spyOn(component, 'onSuccess');
      spyOn(component, 'onError').and.returnValue(of(undefined));

      const mockSubscription = new Subscription();
      component.fileQueueSubscription = mockSubscription;

      component.retryFile(fileUpload1);

      expect(component.uploadFile).toHaveBeenCalled();
      expect(component.action).toHaveBeenCalled();
      expect(component.onSuccess).toHaveBeenCalled();
      expect(component.onError).not.toHaveBeenCalled();
      expect(mockSubscription.closed).toBe(false);
    });

    it('should create a new subscription if the fileQueueSubscription is closed', () => {
      const mockSubscription = new Subscription();
      mockSubscription.unsubscribe();
      component.fileQueueSubscription = mockSubscription;

      spyOn(component, 'uploadFile').and.returnValue(of(undefined));
      spyOn(component, 'action').and.returnValue(of(undefined));
      spyOn(component, 'onSuccess');

      component.retryFile(fileUpload1);

      expect(component.fileQueueSubscription).not.toBe(mockSubscription);
      expect(component.fileQueueSubscription.closed).toBe(true);
    });
  });

  describe('Test canUpload', () => {
    it('should return false if there are no file uploads', () => {
      component.fileUploads = [];
      expect(component.canUpload()).toBe(false);
    });

    it('should return false if some upload is in progress', () => {
      component.fileUploads = fileUploads;
      spyOn(component, 'isSomeUploadInProgress').and.returnValue(true);
      expect(component.canUpload()).toBe(false);
    });

    it('should return true if there are file uploads and no upload is in progress', () => {
      component.fileUploads = fileUploads;
      spyOn(component, 'isSomeUploadInProgress').and.returnValue(false);
      expect(component.canUpload()).toBe(true);
    });
  });

  describe('getFailedMessage', () => {
    it('should return a message indicating no failed uploads when there are none', () => {
      spyOn(component, 'hasUploadFailed').and.returnValue(false);
      component.fileUploads = fileUploads;
      expect(component.getFailedMessage()).toBe('Warning: 0 file upload failed!');
    });

    it('should return a message indicating one failed upload when there is one', () => {
      spyOn(component, 'hasUploadFailed').and.callFake((f: FileUpload) => f === fileUpload1);
      component.fileUploads = fileUploads;
      expect(component.getFailedMessage()).toBe('Warning: 1 file upload failed!');
    });

    it('should return a message indicating multiple failed uploads when there are multiple', () => {
      spyOn(component, 'hasUploadFailed').and.returnValue(true);
      component.fileUploads = fileUploads;
      expect(component.getFailedMessage()).toBe('Warning: 2 file uploads failed!');
    });
  });

  describe('hasSomeUploadFailed', () => {
    it('should return false if no uploads have failed', () => {
      spyOn(component, 'hasUploadFailed').and.returnValue(false);
      component.fileUploads = fileUploads;
      expect(component.hasSomeUploadFailed()).toBe(false);
    });

    it('should return true if at least one upload has failed', () => {
      spyOn(component, 'hasUploadFailed').and.callFake((f: FileUpload) => f === fileUpload1);
      component.fileUploads = fileUploads;
      expect(component.hasSomeUploadFailed()).toBe(true);
    });
  });

  describe('hasUploadFailed', () => {
    it('should return true if the upload status is FAILED', () => {
      const file = new File(['abc'], 'abc.txt');
      expect(component.hasUploadFailed(new FileUpload(file, FileUploadStatus.FAILED))).toBe(true);
    });

    it('should return false if the upload status is NOT FAILED', () => {
      const file = new File(['abc'], 'abc.txt');
      expect(component.hasUploadFailed(new FileUpload(file))).toBe(false);
    });
  });

  describe('isSomeUploadInProgress', () => {
    it('should return false if no uploads are in progress', () => {
      spyOn(component, 'isUploadInProgress').and.returnValue(false);
      component.fileUploads = fileUploads;
      expect(component.isSomeUploadInProgress()).toBe(false);
    });

    it('should return true if at least one upload is in progress', () => {
      spyOn(component, 'isUploadInProgress').and.callFake((f: FileUpload) => f === fileUpload1);
      component.fileUploads = fileUploads;
      expect(component.isSomeUploadInProgress()).toBe(true);
    });
  });

  describe('isUploadInProgress', () => {
    it('should return false if the upload progress is undefined', () => {
      const fileUpload = { progress: undefined } as FileUpload;
      expect(component.isUploadInProgress(fileUpload)).toBe(false);
    });

    it('should return true if the upload progress is not undefined', () => {
      const fileUpload = { progress: 50 } as FileUpload;
      expect(component.isUploadInProgress(fileUpload)).toBe(true);
    });
  });

  describe('cancel', () => {
    it('should call unsubscribe and dismiss the modal', () => {
      const unsubSpy = jasmine.createSpy();
      const sub = { closed: false, unsubscribe: unsubSpy } as unknown as Subscription;

      component.fileQueueSubscription = sub;
      spyOn(ngbActiveModal, 'dismiss');

      component.cancel();

      expect(sub.unsubscribe).toHaveBeenCalled();
      expect(ngbActiveModal.dismiss).toHaveBeenCalledWith('CANCELLED BY CLICK');
    });
  });

  describe('startUpload', () => {
    it('should start the upload process', () => {
      const mockFileUploads = fileUploads;
      const mockUploadFile = jasmine.createSpy().and.returnValue(of({}));
      const mockAction = jasmine.createSpy().and.returnValue(of({}));
      const mockOnSuccess = jasmine.createSpy();
      const mockOnError = jasmine.createSpy();

      component.fileUploads = mockFileUploads;
      component.uploadFile = mockUploadFile;
      component.action = mockAction;
      component.onSuccess = mockOnSuccess;
      component.onError = mockOnError;

      // Call the method under test
      component.startUpload();

      expect(mockUploadFile).toHaveBeenCalledTimes(mockFileUploads.length);
      expect(mockAction).toHaveBeenCalled();
      expect(mockOnSuccess).toHaveBeenCalled();
      expect(mockOnError).not.toHaveBeenCalled();
    });

    it('should handle errors', () => {
      const mockFileUploads = fileUploads;
      const mockUploadFile = jasmine
        .createSpy()
        .and.throwError(new HttpErrorResponse({ status: 500 }));
      const mockAction = jasmine.createSpy().and.returnValue(of({}));
      const mockOnSuccess = jasmine.createSpy();
      const mockOnError = jasmine.createSpy().and.returnValue(of(undefined));

      component.fileUploads = mockFileUploads;
      component.uploadFile = mockUploadFile;
      component.action = mockAction;
      component.onSuccess = mockOnSuccess;
      component.onError = mockOnError;

      component.startUpload();

      expect(mockUploadFile).toHaveBeenCalledTimes(1);
      expect(mockAction).not.toHaveBeenCalled();
      expect(mockOnSuccess).not.toHaveBeenCalled();
      expect(mockOnError).toHaveBeenCalledTimes(1);
    });
  });

  describe('onError', () => {
    it('should dismiss the modal and display an error message', () => {
      const errorMsg = 'An error occurred';
      const httpError = new HttpErrorResponse({ statusText: 'Bad Request' });
      spyOn(ngbActiveModal, 'dismiss');

      component.onError(errorMsg, httpError);

      expect(ngbActiveModal.dismiss).toHaveBeenCalledWith('Upload failed');
      expect(modalService.error).toHaveBeenCalledWith(errorMsg, `Status: ${httpError.statusText}`);
    });
  });

  describe('onSuccess', () => {
    it('should display a success message and dismiss the modal if there are no file uploads', () => {
      component.fileUploads = [];
      spyOn(ngbActiveModal, 'dismiss');

      component.onSuccess();

      expect(toastService.success).toHaveBeenCalledWith(TOAST_FILE_UPLOAD_SUCCESS_MSG);
      expect(ngbActiveModal.dismiss).toHaveBeenCalledWith('Action done');
    });

    it('should display an error message if there are failed files', () => {
      component.fileUploads = fileUploads;
      fileUploads[0].status = FileUploadStatus.FAILED;
      spyOn(ngbActiveModal, 'dismiss');

      component.onSuccess();

      expect(toastService.error).toHaveBeenCalledWith(TOAST_FILE_UPLOAD_ERROR_MSG);
    });

    it('should not dismiss the modal or display a success message if there are file uploads and no failed files', () => {
      component.fileUploads = fileUploads;
      expect(component.failedFiles).toHaveSize(0);
      spyOn(ngbActiveModal, 'dismiss');

      component.onSuccess();

      expect(toastService.success).not.toHaveBeenCalled();
      expect(ngbActiveModal.dismiss).not.toHaveBeenCalled();
    });
  });
});
