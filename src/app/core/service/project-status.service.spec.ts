import { Com3tService } from './com3t.service';
import {
  HttpClientTestingModule,
  HttpTestingController,
  TestRequest
} from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { StatusChangeResult } from '../model/status/status-change-result';
import { ProjectStatusService } from './project-status.service';
import { ProjectStage } from '../model/status/project-stage';
import { StageStatus } from '../model/status/stage-status';
import { ProjectStatus } from '../model/status/project-status';

describe('Test service: Project Status Service', () => {
  let service: ProjectStatusService;
  let httpMock: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule],
      providers: [Com3tService]
    });
    service = TestBed.inject(ProjectStatusService);
    httpMock = TestBed.inject(HttpTestingController);
  });

  describe('Test canRun', () => {
    it('Should return the change status result', () => {
      const projectId = 'ProjectId';

      const changeResult: StatusChangeResult = {
        allowed: true,
        description: 'Allowed',
        initialStatus: new ProjectStatus(ProjectStage.DEDUPLICATION, StageStatus.DONE),
        requestedStatus: new ProjectStatus(ProjectStage.EXPORT, StageStatus.DONE)
      };

      let response: StatusChangeResult | undefined;

      // When calling canRun
      service
        .canRun(projectId, new ProjectStatus(ProjectStage.EXPORT, StageStatus.DONE))
        .subscribe((result: StatusChangeResult) => {
          response = result;
        });

      const expectedBody = new ProjectStatus(ProjectStage.EXPORT, StageStatus.DONE);
      expectedBody.projectId = projectId;

      // Then
      const req: TestRequest = httpMock.expectOne(`/api/rest/v1/status/check-next-is-authorized`);
      expect(req.request.method).toBe('POST');
      expect(req.request.body).toEqual(expectedBody);

      req.flush(changeResult);

      expect(response).toBe(changeResult);
      httpMock.verify();
    });
  });

  describe('Test getProjectHistory', () => {
    it('Should return the project status history', () => {
      const changeResult: ProjectStatus[] = [
        new ProjectStatus(ProjectStage.CREATED, StageStatus.DONE),
        new ProjectStatus(ProjectStage.LOADING_FILES, StageStatus.DONE),
        new ProjectStatus(ProjectStage.ANALYSIS, StageStatus.IN_PROGRESS),
        new ProjectStatus(ProjectStage.CONVERSION, null),
        new ProjectStatus(ProjectStage.EXPORT, null),
        new ProjectStatus(ProjectStage.SYRTIS_IMPORT, null)
      ];

      let response: ProjectStatus[] = [];

      // When calling canRun
      service.getProjectHistory('ProjectId').subscribe((result: ProjectStatus[]) => {
        response = result;
      });

      // Then
      const req: TestRequest = httpMock.expectOne(`/api/rest/v1/status/projects/ProjectId/history`);
      expect(req.request.method).toBe('GET');

      req.flush(changeResult);

      expect(response).toBe(changeResult);
      httpMock.verify();
    });
  });
});
