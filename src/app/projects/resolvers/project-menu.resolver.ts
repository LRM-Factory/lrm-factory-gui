import { ActivatedRouteSnapshot, ResolveFn } from '@angular/router';
import { Project } from '../../core/model/project/project';
import { Observable, of, switchMap } from 'rxjs';
import { inject } from '@angular/core';
import { ProjectService } from '../../core/service/project.service';
import { NavMenuItem } from '../../shared/components/nav-menu/nav-menu-item';
import { INavMenuFactory } from '../../shared/components/interface/nav-menu-factory.interface';
import { ProjectMenuFactory } from './project-menu.factory';

export const ProjectMenuResolver: ResolveFn<NavMenuItem[] | null> = (
  route: ActivatedRouteSnapshot
): Observable<NavMenuItem[] | null> | null => {
  const projectId: string = route.params['projectId'];

  if (!projectId) {
    return null;
  }
  const factory: INavMenuFactory = new ProjectMenuFactory();

  return inject(ProjectService)
    .get(projectId)
    .pipe(switchMap((project: Project | null) => of(factory.buildMenus(project))));
};
