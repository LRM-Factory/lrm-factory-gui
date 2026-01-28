import { ActivatedRouteSnapshot, RouterStateSnapshot } from '@angular/router';
import { TestBed } from '@angular/core/testing';
import { mockService } from '../../../testing/utils/test.utils';
import { EnvironmentInjector, runInInjectionContext } from '@angular/core';
import { Observable, of, throwError } from 'rxjs';
import { Com3tService } from '../../core/service/com3t.service';
import { JobsResolver } from './jobs.resolver';
import { Job } from '../../core/model/job/job';
import { generateJobs } from '../../../testing/utils/projects-test.utils';
import { ModalService } from '../../shared/modals/modal.service';
import { HttpErrorResponse } from '@angular/common/http';
import { GET_JOBS_ERROR_MSG } from '../../core/message/message.constant';

describe('Test JobsResolver', () => {
  let activatedRoute: ActivatedRouteSnapshot;
  let com3Service: jasmine.SpyObj<Com3tService>;
  let modalService: jasmine.SpyObj<ModalService>;

  beforeEach(() => {
    activatedRoute = {
      params: {
        projectId: 'project1'
      }
    } as unknown as ActivatedRouteSnapshot;
  });

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        mockService(Com3tService, 'Com3tService', ['getJobs']),
        mockService(ModalService, 'ModalService', ['error'])
      ]
    });
    com3Service = TestBed.inject(Com3tService) as jasmine.SpyObj<Com3tService>;
    modalService = TestBed.inject(ModalService) as jasmine.SpyObj<ModalService>;
  });

  it('Should return empty array if no projectId in route params', () => {
    // Given params don't include any projectId value
    activatedRoute.params['projectId'] = undefined;

    // When calling the resolver
    const resolvedJobsObs = runInInjectionContext(TestBed.inject(EnvironmentInjector), () =>
      JobsResolver(activatedRoute, {} as RouterStateSnapshot)
    );

    expect(resolvedJobsObs).toHaveSize(0);
  });
  it('Should return the jobs if identifier is defined', () => {
    // Given params don't include any projectId value
    expect(activatedRoute.params['projectId']).toEqual('project1');

    const jobs: Job[] = generateJobs(5);
    com3Service.getJobs.and.returnValue(of(jobs));

    // When calling the resolver
    const resolvedJobsObs = runInInjectionContext(TestBed.inject(EnvironmentInjector), () =>
      JobsResolver(activatedRoute, {} as RouterStateSnapshot)
    ) as Observable<Job[]>;

    // Then we should have the jobs in an observable
    resolvedJobsObs.subscribe(resolvedJobs => {
      expect(resolvedJobs).toBe(jobs);
      expect(com3Service.getJobs).toHaveBeenCalledWith('project1');
    });
  });
  it('should handle http error', () => {
    const httpError = new HttpErrorResponse({ error: 'error occurred' });
    com3Service.getJobs.and.returnValue(throwError(() => httpError));

    // When calling the resolver
    const resolvedJobsObs = runInInjectionContext(TestBed.inject(EnvironmentInjector), () =>
      JobsResolver(activatedRoute, {} as RouterStateSnapshot)
    ) as Observable<Job[]>;

    // Then we should have the jobs in an observable
    resolvedJobsObs.subscribe(resolvedJobs => {
      expect(resolvedJobs).toEqual([]);
      expect(com3Service.getJobs).toHaveBeenCalledWith('project1');
      expect(modalService.error).toHaveBeenCalledWith(GET_JOBS_ERROR_MSG, httpError);
    });
  });
});
