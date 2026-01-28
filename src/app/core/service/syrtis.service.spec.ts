import { SyrtisService } from './syrtis.service';
import { TestBed } from '@angular/core/testing';
import {
  HttpClientTestingModule,
  HttpTestingController,
  TestRequest
} from '@angular/common/http/testing';
import { SyrtisImportReport } from '../../projects/conversion/syrtis-report/syrtis-import-report';
import { SyrtisImportStatus } from '../../projects/conversion/syrtis-report/syrtis-import-status';

describe('SyrtisService Test', () => {
  let service: jasmine.SpyObj<SyrtisService>;
  let httpMock: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule],
      providers: [SyrtisService]
    });
    service = TestBed.inject(SyrtisService) as jasmine.SpyObj<SyrtisService>;
    httpMock = TestBed.inject(HttpTestingController);
    spyOn(console, 'error');
  });

  it('should instantiate', () => {
    expect(service).toBeTruthy();
  });

  describe('Test getSyrtisImport', () => {
    it('should return the import report', () => {
      let response: SyrtisImportReport | null | undefined;

      service
        .getSyrtisImport('projectId')
        .subscribe((res: SyrtisImportReport | null | undefined) => {
          response = res;
        });
      const req = httpMock.expectOne('/api/rest/v1/projects/projectId/syrtis-import-report');
      expect(req.request.method).toBe('GET');

      const syrtisImportReport = new SyrtisImportReport(
        'reportId',
        SyrtisImportStatus.COMPLETED,
        'Message test',
        4,
        5
      );
      req.flush(syrtisImportReport);

      expect(response).toEqual(syrtisImportReport);
    });
    it('should return undefined if request throws', () => {
      let response: SyrtisImportReport | null | undefined = null;

      service
        .getSyrtisImport('projectId')
        .subscribe((res: SyrtisImportReport | null | undefined) => {
          response = res;
        });
      const req = httpMock.expectOne('/api/rest/v1/projects/projectId/syrtis-import-report');
      expect(req.request.method).toBe('GET');

      const error = { status: 500, statusText: 'Internal Server Error' };
      req.flush(null, error);

      expect(response).toBeUndefined();
      expect(console.error).toHaveBeenCalled();
    });
  });

  describe('Test isSyrtisAvailable', () => {
    it('should return true if syrtis service is enabled', () => {
      let response: boolean | undefined;
      service.isSyrtisAvailable().subscribe(res => {
        response = res;
      });
      const req: TestRequest = httpMock.expectOne('/api/rest/v1/syrtis/availability');
      expect(req.request.method).toEqual('GET');

      req.flush(false);

      expect(response).toBeFalse();

      httpMock.verify();
    });
  });

  describe('Test Syrtis-Import', () => {
    it('should trigger import', () => {
      let response = '';
      service.runSyrtisImport('abc-def-1234').subscribe(res => {
        response = res;
      });

      const req: TestRequest = httpMock.expectOne(
        r => r.url === '/api/rest/v1/projects/abc-def-1234/action/start-syrtis-import'
      );
      expect(req.request.method).toBe('POST');
      expect(req.request.responseType).toBe('text');

      req.flush('Import success');

      expect(response).toEqual('Import success');

      httpMock.verify();
    });
  });
});
