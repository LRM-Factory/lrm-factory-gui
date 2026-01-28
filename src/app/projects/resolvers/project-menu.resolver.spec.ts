import { ActivatedRouteSnapshot, RouterStateSnapshot } from '@angular/router';
import { TestBed, waitForAsync } from '@angular/core/testing';
import { mockService } from '../../../testing/utils/test.utils';
import { ProjectService } from '../../core/service/project.service';
import { EnvironmentInjector, runInInjectionContext } from '@angular/core';
import { Project } from '../../core/model/project/project';
import { Observable, of } from 'rxjs';
import { ProjectMenuResolver } from './project-menu.resolver';
import { NavMenuItem } from '../../shared/components/nav-menu/nav-menu-item';
import { ProjectMenuFactory } from './project-menu.factory';

describe('Test ProjectMenuResolver', () => {
  let activatedRoute: ActivatedRouteSnapshot;
  let projectService: jasmine.SpyObj<ProjectService>;

  let project: Project;

  beforeEach(() => {
    project = new Project('project1', 'Project 1');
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
      ProjectMenuResolver(activatedRoute, {} as RouterStateSnapshot)
    );

    expect(resolvedProject).toBeNull();
  });
  it('Should return the project if identifier is defined', waitForAsync(() => {
    // Given params don't include any projectId value
    expect(activatedRoute.params['projectId']).toEqual('project1');

    projectService.get.and.returnValue(of(project));
    const menuItems: NavMenuItem[] = new ProjectMenuFactory().buildMenus(project);

    // When calling the resolver
    const resolvedProjectMenuObs: Observable<NavMenuItem[]> = runInInjectionContext(
      TestBed.inject(EnvironmentInjector),
      () => ProjectMenuResolver(activatedRoute, {} as RouterStateSnapshot)
    ) as Observable<NavMenuItem[]>;

    // Then we should have the project in an observable
    resolvedProjectMenuObs.subscribe(resolvedProject => {
      expect(resolvedProject).toEqual(menuItems);
    });
  }));
});
