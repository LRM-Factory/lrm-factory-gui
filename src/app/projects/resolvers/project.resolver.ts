import { ActivatedRouteSnapshot, ResolveFn } from '@angular/router';
import { Project } from '../../core/model/project/project';
import { Observable } from 'rxjs';
import { inject } from '@angular/core';
import { ProjectService } from '../../core/service/project.service';

export const ProjectResolver: ResolveFn<Project | null> = (
  route: ActivatedRouteSnapshot
): Observable<Project | null> | null => {
  const projectId: string = route.params['projectId'];

  return projectId ? inject(ProjectService).get(projectId) : null;
};
