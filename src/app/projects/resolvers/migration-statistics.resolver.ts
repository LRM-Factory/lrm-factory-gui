import { ActivatedRouteSnapshot, ResolveFn } from '@angular/router';
import { catchError, Observable, of } from 'rxjs';
import { ModalService } from '../../shared/modals/modal.service';
import { inject } from '@angular/core';
import { Com3tService } from '../../core/service/com3t.service';
import { GET_MIGRATION_REPORTS_ERROR_MSG } from '../../core/message/message.constant';
import { MigrationStatistics } from '../../core/model/migration/migration-statistics';

export const MigrationStatisticsResolver: ResolveFn<MigrationStatistics[]> = (
  route: ActivatedRouteSnapshot
): Observable<MigrationStatistics[]> | MigrationStatistics[] => {
  const projectId: string = route.params['projectId'];
  const modalService: ModalService = inject(ModalService);

  if (!projectId) {
    return [];
  }

  return inject(Com3tService)
    .getMigrationReports(projectId)
    .pipe(
      catchError((err: Error) => {
        modalService.error(GET_MIGRATION_REPORTS_ERROR_MSG, err);
        return of([]);
      })
    );
};
