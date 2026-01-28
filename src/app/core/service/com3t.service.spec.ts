import { Com3tService } from './com3t.service';
import {
  HttpClientTestingModule,
  HttpTestingController,
  TestRequest
} from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { Job } from '../model/job/job';
import { generateJobs } from '../../../testing/utils/projects-test.utils';
import { MigrationStatistics } from '../model/migration/migration-statistics';
import { of } from 'rxjs';
import { mockService } from '../../../testing/utils/test.utils';
import { FileSaver } from './file-saver.interface';
import { StorageObjectType } from '../model/storage/storage-object-type';
import { GlobalUtils } from '../utils/global.utils';
import { Statistics } from '../model/analysis/statistics';
import { generateRandomStatisticsArray } from '../../../testing/utils/analysis-test.utils';
import { AnalysisStatistics } from '../model/analysis/analysis-statistics';
import { AnalysisUnmappedVariable } from '../model/analysis/analysis-unmapped-variable';
import { AnalysisUnresolvedVariables } from '../model/analysis/analysis-unresolved-variables';
import { AnalysisUnknownVariable } from '../model/analysis/analysis-unknown-variable';

describe('Test service: Com3t Service', () => {
  let com3tService: Com3tService;
  let httpMock: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule],
      providers: [Com3tService, mockService(FileSaver, 'FileSaver', ['saveAs'])]
    });
    com3tService = TestBed.inject(Com3tService);
    httpMock = TestBed.inject(HttpTestingController);
  });

  describe('Test Analysis', () => {
    it('Should run the analysis', () => {
      com3tService.runAnalysis('abc-def-1234').subscribe();

      const req = httpMock.expectOne(
        r => r.url === '/api/rest/v1/projects/abc-def-1234/action/start-analysis'
      );
      expect(req.request.method).toBe('POST');

      req.flush(true);

      httpMock.verify();
    });
  });
  describe('Test Migration', () => {
    it('Should run the migration', () => {
      com3tService.runMigration('abc-def-1234').subscribe();

      const req = httpMock.expectOne(
        r => r.url === '/api/rest/v1/projects/abc-def-1234/action/start-migration'
      );
      expect(req.request.method).toBe('POST');

      req.flush(true);

      httpMock.verify();
    });
  });
  describe('Test Deduplication', () => {
    it('Should run the deduplication', () => {
      com3tService.runDeduplication('abc-def-1234', 'ALL').subscribe();

      const req = httpMock.expectOne(
        r => r.url === '/api/rest/v1/projects/abc-def-1234/action/start-deduplication'
      );
      expect(req.request.method).toBe('POST');
      expect(req.request.params.get('entityType')).toBe('ALL');

      req.flush(true);

      httpMock.verify();
    });
  });
  describe('Test Export', () => {
    [undefined, true, false].forEach(value =>
      it(`Should run the export, with withSyrtisImport as ${value}`, () => {
        com3tService.runExport('abc-def-1234', value).subscribe();

        const expectedParamValue = GlobalUtils.booleanToString(value);

        const req = httpMock.expectOne(
          r => r.url === '/api/rest/v1/projects/abc-def-1234/action/start-export'
        );
        expect(req.request.method).toBe('POST');
        expect(req.request.params.get('withSyrtisImport')).toBe(expectedParamValue);

        req.flush(true);

        httpMock.verify();
      })
    );
  });

  describe('Test getJobs', () => {
    it('Should perform the request', () => {
      // Given the project identifier ProjectId
      const jobs: Job[] = generateJobs(10);
      let response: Job[] = [];

      // When calling create
      com3tService.getJobs('ProjectId').subscribe((result: Job[]) => {
        response = result as Job[];
      });

      // Then
      const req: TestRequest = httpMock.expectOne(`/api/rest/v1/projects/ProjectId/jobs`);
      expect(req.request.method).toBe('GET');

      req.flush(jobs);

      expect(response).toBe(jobs);
      httpMock.verify();
    });
  });

  describe('Test getStatistics', () => {
    it('should retrieve and build statistics for a project', () => {
      const projectId = 'project123';
      const expectedStatistics: Statistics[] = generateRandomStatisticsArray(5);
      let response: AnalysisStatistics | undefined;

      com3tService.getStatistics(projectId).subscribe((statistics: AnalysisStatistics) => {
        response = statistics;
      });

      const req: TestRequest = httpMock.expectOne(`/api/rest/v1/projects/${projectId}/statistics`);
      expect(req.request.method).toBe('GET');

      req.flush(expectedStatistics);

      expect(response).toEqual(AnalysisStatistics.buildFromStatistics(expectedStatistics));
    });
  });

  describe('Test getUnmappedVariables', () => {
    it('should retrieve and build unmapped variables for a project', () => {
      const projectId = 'project123';
      const expected: AnalysisUnresolvedVariables = new AnalysisUnresolvedVariables(
        [new AnalysisUnmappedVariable('analysisUnmappedVariables1', 'name1', 2)],
        [new AnalysisUnknownVariable('analysisUnknownVariables1', 3)]
      );
      let response: AnalysisUnresolvedVariables | undefined;

      com3tService
        .getUnmappedVariables(projectId)
        .subscribe((statistics: AnalysisUnresolvedVariables) => {
          response = statistics;
        });

      const req: TestRequest = httpMock.expectOne(
        `/api/rest/v1/projects/${projectId}/analysis/unresolved-variables`
      );
      expect(req.request.method).toBe('GET');

      req.flush(expected);

      expect(response).toEqual(expected);
    });
  });

  describe('Test getMigrationReports', () => {
    it('Should perform the request and return the report', () => {
      const stats: MigrationStatistics[] = [
        { title: 'MigStats1', type: 'info', value: '46', description: 'stats1', batchNumber: 0 },
        { title: 'MigStats2', type: 'other', value: 'abc', description: 'stats2', batchNumber: 45 }
      ];
      let response: MigrationStatistics[] = [];

      // When calling getMigrationReports
      com3tService.getMigrationReports('ProjectId').subscribe((result: MigrationStatistics[]) => {
        response = result as MigrationStatistics[];
      });

      // Then
      const req: TestRequest = httpMock.expectOne(
        `/api/rest/v1/projects/ProjectId/migration-reports`
      );
      expect(req.request.method).toBe('GET');

      req.flush(stats);

      expect(response).toBe(stats);
      httpMock.verify();
    });
  });

  describe('Test downloadMigrationResults', () => {
    it('should download and save the zip', () => {
      spyOn(com3tService, 'download').and.stub();
      spyOn(com3tService, 'handleDownloadError').and.returnValue(of(undefined));
      const projectId = 'projectId';

      let response: Blob = new Blob(['']);

      com3tService.downloadMigrationResults(projectId).subscribe(res => {
        response = res as Blob;
      });
      // Then
      const req: TestRequest = httpMock.expectOne(
        `/api/rest/v1/projects/projectId/migration-results`
      );

      const blob: Blob = new Blob(['myblobContent'], { type: 'application/octet-stream' });
      req.flush(blob);

      expect(req.request.method).toBe('GET');
      expect(response).toBe(blob);
      const b = new Blob([blob], { type: 'application/octet-stream' });
      expect(com3tService.download).toHaveBeenCalledOnceWith(
        projectId,
        b,
        StorageObjectType.RESULTS,
        'results'
      );
      expect(com3tService.handleDownloadError).not.toHaveBeenCalled();

      httpMock.verify();
    });
  });

  describe('test isMigrationExportAvailable', () => {
    it('should return true if the export is available', () => {
      let response = false;

      com3tService.isMigrationExportAvailable('projectIdExport').subscribe(res => (response = res));

      const req: TestRequest = httpMock.expectOne(
        `/api/rest/v1/projects/projectIdExport/export/available`
      );

      req.flush(true);

      expect(req.request.method).toBe('GET');
      expect(response).toBeTrue();

      httpMock.verify();
    });

    it('should return false if the export is NOT available', () => {
      let response = true;

      com3tService.isMigrationExportAvailable('projectIdExport').subscribe(res => (response = res));

      const req: TestRequest = httpMock.expectOne(
        `/api/rest/v1/projects/projectIdExport/export/available`
      );

      req.flush(false);

      expect(req.request.method).toBe('GET');
      expect(response).toBeFalse();

      httpMock.verify();
    });
  });
});
