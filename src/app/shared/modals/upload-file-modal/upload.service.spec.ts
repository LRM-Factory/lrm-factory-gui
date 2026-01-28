import { HttpClientTestingModule, HttpTestingController } from '@angular/common/http/testing';
import { UploadService } from './upload.service';
import { TestBed } from '@angular/core/testing';
import { HttpEvent, HttpEventType, HttpUploadProgressEvent } from '@angular/common/http';
import { skipWhile } from 'rxjs';

describe('Test service: UploadService', () => {
  let uploadService: UploadService;
  let httpMock: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule],
      providers: [UploadService]
    });
    uploadService = TestBed.inject(UploadService);
    httpMock = TestBed.inject(HttpTestingController);
  });

  it('Should put a file', () => {
    const file: File = new File(['abcdef'], 'test.pdf');
    uploadService
      .uploadFile('http://upload.example.com/custom/url/generate/minio', file)
      .subscribe();
    const req = httpMock.expectOne(
      r => r.url === 'http://upload.example.com/custom/url/generate/minio'
    );
    expect(req.request.method).toBe('PUT');

    req.flush({});
    httpMock.verify();
  });

  it('Should report upload progress', done => {
    const file: File = new File(['abcdef'], 'test.pdf');
    uploadService
      .uploadFile('http://upload.example.com/custom/url/generate/minio', file)
      .pipe(
        // Skip the first event (type HttpEventType.Sent)
        skipWhile((event: HttpEvent<unknown>) => event.type === 0)
      )
      .subscribe((event: HttpEvent<unknown>) => {
        expect(event.type).toEqual(HttpEventType.UploadProgress);
        expect((event as HttpUploadProgressEvent).loaded).toEqual(7);
        expect((event as HttpUploadProgressEvent).total).toEqual(10);
        done();
      });

    const req = httpMock.expectOne('http://upload.example.com/custom/url/generate/minio');

    req.event({ type: HttpEventType.UploadProgress, loaded: 7, total: 10 });
    httpMock.verify();
  });
});
