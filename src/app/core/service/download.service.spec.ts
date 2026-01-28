import { DownloadService } from './download.service';
import { ToastService } from '../../shared/toast/toast.service';
import { ModalService } from '../../shared/modals/modal.service';
import { IFileSaver } from './file-saver.interface';
import { StorageObjectType } from '../model/storage/storage-object-type';
import {
  FILE_DOWNLOAD_EMPTY_ERROR_MSG,
  FILE_DOWNLOAD_MAIN_ERROR_MSG,
  TOAST_FILES_DOWNLOAD_SUCCESS_MSG
} from '../message/message.constant';
import { catchError, of } from 'rxjs';
import { tap } from 'rxjs/operators';
import { HttpErrorResponse } from '@angular/common/http';

describe('Download Service spec', () => {
  let service: DownloadService;

  let toastService: jasmine.SpyObj<ToastService>;
  let modalService: jasmine.SpyObj<ModalService>;
  let fileSaver: jasmine.SpyObj<IFileSaver>;

  beforeEach(() => {
    toastService = jasmine.createSpyObj('ToastService', ['success']);
    modalService = jasmine.createSpyObj('ModalService', ['error']);
    fileSaver = jasmine.createSpyObj('IFileSaver', ['saveAs']);

    service = new DownloadService(toastService, modalService, fileSaver);
  });

  it('should instantiate', () => {
    expect(service).toBeTruthy();
  });

  describe('Test download', () => {
    beforeEach(() => {
      jasmine.clock().install();
      // Mock the clock - Now()
      jasmine.clock().mockDate(new Date('2024-05-18T14:47:52'));
    });

    afterEach(jasmine.clock().uninstall);

    it('should process download', () => {
      // Given we have a project id
      const projectId = 'abcdefghijklmnop';
      const blob = new Blob(['blobContents']);

      service.download(projectId, blob, StorageObjectType.RESULTS, 'defaultName');

      const savedBlob = new Blob([blob], { type: 'application/octet-stream' });

      expect(fileSaver.saveAs).toHaveBeenCalledOnceWith(
        savedBlob,
        'results_abcdefgh_2024-5-18_14-47-52.zip'
      );
      expect(toastService.success).toHaveBeenCalledOnceWith(TOAST_FILES_DOWNLOAD_SUCCESS_MSG);
    });

    it('should throw an error if blob is empty', (done: DoneFn) => {
      // Given we have a project id, and an empty blob
      const projectId = 'abcdefghijklmnop';
      const blob = new Blob(['']);
      expect(blob.size).toEqual(0);

      of(blob)
        .pipe(
          tap((b: Blob) => service.download(projectId, b, StorageObjectType.SOURCES, 'sources')),
          tap(() => fail()), // Should not pass through this tap
          catchError(e => {
            // Instead should go directly to the catchError
            expect(e.message).toEqual(FILE_DOWNLOAD_EMPTY_ERROR_MSG);
            expect(fileSaver.saveAs).not.toHaveBeenCalled();
            expect(toastService.success).not.toHaveBeenCalled();
            return of(done());
          })
        )
        .subscribe();
    });
  });
  describe('Test handleDownloadError', () => {
    beforeEach(() => spyOn(console, 'error'));

    it('should call modal.error with the error message if it is a string', () => {
      service.handleDownloadError('My String Error', 'My msg 404').subscribe();

      expect(modalService.error).toHaveBeenCalledOnceWith('My String Error');
      expect(console.error).toHaveBeenCalledOnceWith('My String Error');
    });
    it('should call modal.error with the 404 error message if it is a 404 error', () => {
      const error = { status: 404 };
      service.handleDownloadError(error as HttpErrorResponse, 'My msg 404').subscribe();

      expect(modalService.error).toHaveBeenCalledOnceWith('My msg 404');
      expect(console.error).toHaveBeenCalledOnceWith(error);
    });
    it('should call modal.error with the main error message if it is a non 404 error', () => {
      const error = { status: 500 };
      service.handleDownloadError(error as HttpErrorResponse, 'My msg 404').subscribe();

      expect(modalService.error).toHaveBeenCalledOnceWith(FILE_DOWNLOAD_MAIN_ERROR_MSG);
      expect(console.error).toHaveBeenCalledOnceWith(error);
    });
  });
});
