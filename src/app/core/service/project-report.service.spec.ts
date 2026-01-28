import {
  HttpClientTestingModule,
  HttpTestingController,
  TestRequest
} from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { ProjectReportService } from './project-report.service';
import { StorageObjectUrl } from '../model/storage/storage-object-url';
import { mockService } from '../../../testing/utils/test.utils';
import { FileSaver, IFileSaver } from './file-saver.interface';

describe('Test service: Project Report Service', () => {
  let service: ProjectReportService;
  let httpMock: HttpTestingController;
  let fileSaver: jasmine.SpyObj<IFileSaver>;

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule],
      providers: [ProjectReportService, mockService(FileSaver, 'FileSaver', ['saveAs'])]
    });
    service = TestBed.inject(ProjectReportService);
    httpMock = TestBed.inject(HttpTestingController);
    fileSaver = TestBed.inject(FileSaver) as jasmine.SpyObj<IFileSaver>;
  });

  describe('Test get project report', () => {
    it('should get report and save to disk', () => {
      // Given
      const projectId = 'projectId';
      const objectUrl: StorageObjectUrl = new StorageObjectUrl('http://test.report.com');
      let response: StorageObjectUrl = new StorageObjectUrl('');

      // When
      service.generateReport(projectId, 'name').subscribe((res: StorageObjectUrl) => {
        response = res;
      });

      // Then
      const req: TestRequest = httpMock.expectOne(`/api/rest/v1/projects/${projectId}/report/urls`);
      expect(req.request.method).toBe('GET');

      req.flush(objectUrl);

      expect(response.url).toEqual(objectUrl.url);
      httpMock.verify();
      expect(fileSaver.saveAs).toHaveBeenCalledOnceWith('http://test.report.com', 'name');
    });
  });
});
