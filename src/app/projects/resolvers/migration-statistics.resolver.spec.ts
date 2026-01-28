import { ActivatedRouteSnapshot, RouterStateSnapshot } from '@angular/router';
import { TestBed } from '@angular/core/testing';
import { mockService } from '../../../testing/utils/test.utils';
import { EnvironmentInjector, runInInjectionContext } from '@angular/core';
import { Observable, of, throwError } from 'rxjs';
import { Com3tService } from '../../core/service/com3t.service';
import { ModalService } from '../../shared/modals/modal.service';
import { HttpErrorResponse } from '@angular/common/http';
import { GET_MIGRATION_REPORTS_ERROR_MSG } from '../../core/message/message.constant';
import { MigrationStatistics } from '../../core/model/migration/migration-statistics';
import { MigrationStatisticsResolver } from './migration-statistics.resolver';

describe('Test MigrationStatisticsResolver', () => {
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
        mockService(Com3tService, 'Com3tService', ['getMigrationReports']),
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
    const resolvedStatsObs = runInInjectionContext(TestBed.inject(EnvironmentInjector), () =>
      MigrationStatisticsResolver(activatedRoute, {} as RouterStateSnapshot)
    );

    expect(resolvedStatsObs).toHaveSize(0);
  });
  it('Should return the migration statistics if identifier is defined', () => {
    // Given params include a projectId value
    expect(activatedRoute.params['projectId']).toEqual('project1');

    const stats: MigrationStatistics[] = [
      { title: 'MigStats1', type: 'info', value: '46', description: 'stats1', batchNumber: 0 },
      { title: 'MigStats2', type: 'other', value: 'abc', description: 'stats2', batchNumber: 45 }
    ];
    com3Service.getMigrationReports.and.returnValue(of(stats));

    // When calling the resolver
    const resolvedStatsObs = runInInjectionContext(TestBed.inject(EnvironmentInjector), () =>
      MigrationStatisticsResolver(activatedRoute, {} as RouterStateSnapshot)
    ) as Observable<MigrationStatistics[]>;

    // Then we should have the statistics in an observable
    resolvedStatsObs.subscribe(resolvedStats => {
      expect(resolvedStats).toBe(stats);
      expect(com3Service.getMigrationReports).toHaveBeenCalledWith('project1');
    });
  });
  it('should handle http error', () => {
    const httpError = new HttpErrorResponse({ error: 'error occurred' });
    com3Service.getMigrationReports.and.returnValue(throwError(() => httpError));

    // When calling the resolver
    const resolvedStatsObs = runInInjectionContext(TestBed.inject(EnvironmentInjector), () =>
      MigrationStatisticsResolver(activatedRoute, {} as RouterStateSnapshot)
    ) as Observable<MigrationStatistics[]>;

    // Then we should have the statistics in an observable
    resolvedStatsObs.subscribe(resolvedStats => {
      expect(resolvedStats).toEqual([]);
      expect(com3Service.getMigrationReports).toHaveBeenCalledWith('project1');
      expect(modalService.error).toHaveBeenCalledWith(GET_MIGRATION_REPORTS_ERROR_MSG, httpError);
    });
  });
});
