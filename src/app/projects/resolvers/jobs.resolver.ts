import { ActivatedRouteSnapshot, ResolveFn } from '@angular/router';
import { catchError, Observable, of } from 'rxjs';
import { Job } from '../../core/model/job/job';
import { inject } from '@angular/core';
import { Com3tService } from '../../core/service/com3t.service';
import { ModalService } from '../../shared/modals/modal.service';
import { GET_JOBS_ERROR_MSG } from '../../core/message/message.constant';

export const JobsResolver: ResolveFn<Job[]> = (
  route: ActivatedRouteSnapshot
): Observable<Job[]> | Job[] => {
  const projectId: string = route.params['projectId'];
  const modalService: ModalService = inject(ModalService);

  if (!projectId) {
    return [];
  }

  return inject(Com3tService)
    .getJobs(projectId)
    .pipe(
      catchError((err: Error) => {
        modalService.error(GET_JOBS_ERROR_MSG, err);
        return of([]);
      })
    );
};
