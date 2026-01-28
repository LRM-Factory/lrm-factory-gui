import { ActivatedRouteSnapshot, RouterStateSnapshot } from '@angular/router';
import { ProjectResolver } from './project.resolver';
import { TestBed, waitForAsync } from '@angular/core/testing';
import { mockService } from '../../../testing/utils/test.utils';
import { ProjectService } from '../../core/service/project.service';
import { EnvironmentInjector, runInInjectionContext } from '@angular/core';
import { Project } from '../../core/model/project/project';
import { Observable, of } from 'rxjs';
import { ProjectStatus } from '../../core/model/status/project-status';
import { ProjectStage } from '../../core/model/status/project-stage';
import { StageStatus } from '../../core/model/status/stage-status';

describe('Test ProjectResolver', () => {
  let activatedRoute: ActivatedRouteSnapshot;
  let projectService: jasmine.SpyObj<ProjectService>;

  let project: Project;

  beforeEach(() => {
    project = new Project('project1', 'Project 1');
    project.status = new ProjectStatus(ProjectStage.DEDUPLICATION, StageStatus.ERROR);
    activatedRoute = {
      params: {
        projectId: project.identifier
      }
    } as unknown as ActivatedRouteSnapshot;
  });

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [mockService(ProjectService, 'ProjectService', ['get'])]
    });
    projectService = TestBed.inject(ProjectService) as jasmine.SpyObj<ProjectService>;
  });

  it('Should return null if no projectId in route params', () => {
    // Given params don't include any projectId value
    activatedRoute.params['projectId'] = undefined;

    // When calling the resolver
    const resolvedProject = runInInjectionContext(TestBed.inject(EnvironmentInjector), () =>
      ProjectResolver(activatedRoute, {} as RouterStateSnapshot)
    );

    expect(resolvedProject).toBeNull();
  });
  it('Should return the project if identifier is defined', waitForAsync(() => {
    // Given params don't include any projectId value
    expect(activatedRoute.params['projectId']).toEqual('project1');

    projectService.get.and.returnValue(of(project));

    // When calling the resolver
    const resolvedProjectObs = runInInjectionContext(TestBed.inject(EnvironmentInjector), () =>
      ProjectResolver(activatedRoute, {} as RouterStateSnapshot)
    ) as Observable<Project>;

    // Then we should have the project in an observable
    resolvedProjectObs.subscribe(resolvedProject => {
      expect(resolvedProject).toBe(project);
      expect(project.status.stage).toEqual(ProjectStage.DEDUPLICATION);
      expect(project.status.status).toEqual(StageStatus.ERROR);
    });
  }));
});
