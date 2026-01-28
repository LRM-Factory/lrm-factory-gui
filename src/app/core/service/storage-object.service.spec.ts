import {
  HttpClientTestingModule,
  HttpTestingController,
  TestRequest
} from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { StorageObjectService } from './storage-object.service';
import { generateStorageObjects } from '../../../testing/utils/storage-object-test.utils';
import { StorageObject } from '../model/storage/storage-object';
import { StorageObjectUrl } from '../model/storage/storage-object-url';
import { StorageObjectType } from '../model/storage/storage-object-type';
import { FileSaver, IFileSaver } from './file-saver.interface';
import { mockService } from '../../../testing/utils/test.utils';
import { ModalService } from '../../shared/modals/modal.service';
import { ToastService } from '../../shared/toast/toast.service';
import {
  FILE_DOWNLOAD_MAIN_ERROR_MSG,
  FILE_DOWNLOAD_NOT_FOUND_ERROR_MSG,
  TOAST_FILE_DOWNLOAD_SUCCESS_MSG
} from '../message/message.constant';
import { of } from 'rxjs';

describe('Test service: Storage Object Service', () => {
  let storageObjectService: StorageObjectService;
  let httpMock: HttpTestingController;
  let modalService: jasmine.SpyObj<ModalService>;
  let toastService: jasmine.SpyObj<ToastService>;
  let fileSaver: jasmine.SpyObj<IFileSaver>;

  let storageObjects: StorageObject[];

  beforeEach(() => {
    storageObjects = generateStorageObjects(5);
  });

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule],
      providers: [
        StorageObjectService,
        mockService(ToastService, 'ToastService', ['success']),
        mockService(ModalService, 'ModalService', ['error']),
        mockService(FileSaver, 'FileSaver', ['saveAs'])
      ]
    });
    storageObjectService = TestBed.inject(StorageObjectService);
    httpMock = TestBed.inject(HttpTestingController);
    modalService = TestBed.inject(ModalService) as jasmine.SpyObj<ModalService>;
    toastService = TestBed.inject(ToastService) as jasmine.SpyObj<ToastService>;
    fileSaver = TestBed.inject(FileSaver) as jasmine.SpyObj<IFileSaver>;
  });

  describe('Test StorageObject GET', () => {
    it('Should get all storage object of a project', () => {
      let response: StorageObject[] = [];

      storageObjectService
        .list('abc-def-1234', StorageObjectType.SOURCES)
        .subscribe((result: StorageObject[]) => {
          response = result;
        });

      const req = httpMock.expectOne(r => r.url === '/api/rest/v1/projects/abc-def-1234/objects');
      expect(req.request.method).toBe('GET');

      req.flush(storageObjects);

      expect(response).toBe(storageObjects);
      expect(req.request.params.get('storageObjectType')).toEqual('SOURCES');
      expect(req.request.params.get('path')).toBeNull();
      httpMock.verify();
    });

    it('Should get all storage object of a project with a special path', () => {
      let response: StorageObject[] = [];

      storageObjectService
        .list('abc-def-1234', StorageObjectType.SOURCES, 'extra-path')
        .subscribe((result: StorageObject[]) => {
          response = result;
        });

      const req = httpMock.expectOne(r => r.url === '/api/rest/v1/projects/abc-def-1234/objects');
      expect(req.request.method).toBe('GET');

      req.flush(storageObjects);

      expect(response).toBe(storageObjects);
      expect(req.request.params.get('storageObjectType')).toEqual('SOURCES');
      expect(req.request.params.get('path')).toEqual('extra-path');
      httpMock.verify();
    });

    it('Should get presigned url to put a file', () => {
      let response: StorageObjectUrl = { url: '' };

      storageObjectService
        .presignedObjectUrl('abc-def-1234', 'spec.pdf', StorageObjectType.SOURCES)
        .subscribe((result: StorageObjectUrl) => {
          response = result;
        });

      const req = httpMock.expectOne(r => r.url === '/api/rest/v1/projects/abc-def-1234/urls');
      expect(req.request.method).toBe('GET');

      const toReturn: StorageObjectUrl = {
        url: 'http://localhost/key'
      };
      req.flush(toReturn);

      expect(response).toBe(toReturn);
      expect(req.request.params.get('objectName')).toEqual('spec.pdf');
      expect(req.request.params.get('storageObjectType')).toEqual('SOURCES');
      httpMock.verify();
    });
  });
  describe('Test StorageObject DELETE', () => {
    it('Should delete an object without version', () => {
      storageObjectService
        .delete('abc-def-1234', 'spec.pdf', StorageObjectType.SOURCES)
        .subscribe();

      const req = httpMock.expectOne(r => r.url === '/api/rest/v1/projects/abc-def-1234/objects');
      expect(req.request.method).toBe('DELETE');

      req.flush(null);

      expect(req.request.params.get('objectName')).toEqual('spec.pdf');
      expect(req.request.params.get('storageObjectType')).toEqual('SOURCES');
      expect(req.request.params.get('versionId')).toEqual(null);
      httpMock.verify();
    });
    it('Should delete an object with version', () => {
      storageObjectService
        .delete('abc-def-1234', 'spec.pdf', StorageObjectType.SOURCES, 'v1')
        .subscribe();

      const req = httpMock.expectOne(r => r.url === '/api/rest/v1/projects/abc-def-1234/objects');
      expect(req.request.method).toBe('DELETE');

      req.flush(null);

      expect(req.request.params.get('objectName')).toEqual('spec.pdf');
      expect(req.request.params.get('storageObjectType')).toEqual('SOURCES');
      expect(req.request.params.get('versionId')).toEqual('v1');
      httpMock.verify();
    });
  });
  describe('Test download single storage object', () => {
    beforeEach(() => spyOn(console, 'error'));

    it('Should download the file', () => {
      const url = 'http://my-url.for-download.com/myfile?etc';
      const mockGetUrlResponse = new StorageObjectUrl(url);

      storageObjectService
        .downloadOne({
          projectId: 'projectId',
          storageObjectType: StorageObjectType.SOURCES,
          objectName: 'abc-def-1234'
        })
        .subscribe();

      const reqToGetUrl = httpMock.expectOne(
        r => r.url === '/api/rest/v1/projects/projectId/download-urls'
      );
      expect(reqToGetUrl.request.method).toBe('GET');
      expect(reqToGetUrl.request.params.get('objectName')).toBe('abc-def-1234');
      expect(reqToGetUrl.request.params.get('storageObjectType')).toBe(
        String(StorageObjectType.SOURCES)
      );

      reqToGetUrl.flush(mockGetUrlResponse);

      expect(fileSaver.saveAs).toHaveBeenCalledWith(url, 'abc-def-1234');
      expect(toastService.success).toHaveBeenCalledWith(TOAST_FILE_DOWNLOAD_SUCCESS_MSG);
    });

    [
      { status: 404, expectedMessage: FILE_DOWNLOAD_NOT_FOUND_ERROR_MSG },
      { status: 403, expectedMessage: FILE_DOWNLOAD_MAIN_ERROR_MSG },
      { status: 500, expectedMessage: FILE_DOWNLOAD_MAIN_ERROR_MSG }
    ].forEach(({ status, expectedMessage }) => {
      it('should open the error modal with the right message', () => {
        storageObjectService
          .downloadOne({
            projectId: 'projectId',
            storageObjectType: StorageObjectType.SOURCES,
            objectName: 'abc-def-1234'
          })
          .subscribe({
            complete: () => {
              expect(modalService.error).toHaveBeenCalledOnceWith(expectedMessage);
              expect(toastService.success).not.toHaveBeenCalled();
              expect(fileSaver.saveAs).not.toHaveBeenCalled();
              expect(console.error).toHaveBeenCalled();
            },
            error: () => fail('Error should be handled')
          });
        const reqToGetUrl = httpMock.expectOne(
          r => r.url === '/api/rest/v1/projects/projectId/download-urls'
        );
        reqToGetUrl.flush(null, { status, statusText: 'Error' });
      });
    });

    it('should handle error if saveFile throws', () => {
      const url = 'http://my-url.for-download.com/myfile?etc';
      const mockGetUrlResponse = new StorageObjectUrl(url);
      fileSaver.saveAs.and.throwError('Could not reach file');

      storageObjectService
        .downloadOne({
          projectId: 'projectId',
          storageObjectType: StorageObjectType.SOURCES,
          objectName: 'abc-def-1234'
        })
        .subscribe({
          complete: () => {
            expect(fileSaver.saveAs).toHaveBeenCalledOnceWith(url, 'abc-def-1234');
            expect(modalService.error).toHaveBeenCalledOnceWith(FILE_DOWNLOAD_MAIN_ERROR_MSG);
            expect(toastService.success).not.toHaveBeenCalled();
            expect(console.error).toHaveBeenCalledOnceWith(Error('Could not reach file'));
          },
          error: () => fail('Error should be handled')
        });
      const reqToGetUrl = httpMock.expectOne(
        r => r.url === '/api/rest/v1/projects/projectId/download-urls'
      );
      reqToGetUrl.flush(mockGetUrlResponse);
    });
  });

  describe('Test downloadMigrationResults', () => {
    it('should download and save the zip', () => {
      spyOn(storageObjectService, 'download').and.stub();
      spyOn(storageObjectService, 'handleDownloadError').and.returnValue(of(undefined));
      const projectId = 'projectId';
      const objectNames = ['file1.txt', 'file2.json'];

      let response: Blob = new Blob(['']);

      storageObjectService
        .downloadMulti(projectId, objectNames, StorageObjectType.SOURCES)
        .subscribe(res => {
          response = res as Blob;
        });

      const req: TestRequest = httpMock.expectOne(
        `/api/rest/v1/projects/projectId/download-multiple`
      );

      const blob: Blob = new Blob(['myblobContent'], { type: 'application/octet-stream' });
      req.flush(blob);

      expect(req.request.method).toBe('POST');
      expect(response).toBe(blob);
      const expectedBlob = new Blob([blob], { type: 'application/octet-stream' });
      expect(storageObjectService.download).toHaveBeenCalledOnceWith(
        projectId,
        expectedBlob,
        StorageObjectType.SOURCES,
        'lrm-objects'
      );
      expect(storageObjectService.handleDownloadError).not.toHaveBeenCalled();

      httpMock.verify();
    });
  });
});
