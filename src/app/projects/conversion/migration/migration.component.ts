import { Component, Input, OnDestroy, OnInit } from '@angular/core';
import { Project } from '../../../core/model/project/project';
import { Com3tService } from '../../../core/service/com3t.service';
import { MigrationStatistics } from '../../../core/model/migration/migration-statistics';
import { StatusChangeHandler } from '../../../shared/components/status-checker/status-change-checker/status-change-handler';
import { ProjectStatus } from '../../../core/model/status/project-status';
import { ProjectStage } from '../../../core/model/status/project-stage';
import { StageStatus } from '../../../core/model/status/stage-status';
import { catchError, finalize, Observable, of, Subscription } from 'rxjs';
import { unsubscribe } from '../../../core/utils/rxjs.utils';
import { ModalService } from '../../../shared/modals/modal.service';
import { HttpErrorResponse } from '@angular/common/http';
import {
  DOWNLOAD_MIGRATION_RESULTS_ERROR_MSG,
  RUN_DUPLICATION_ERROR_MSG,
  RUN_EXPORT_ERROR_MSG,
  RUN_SYRTIS_IMPORT_ERROR_MSG,
  TOAST_DEDUPLICATION_STARTED_MSG,
  TOAST_EXPORT_STARTED_MSG,
  TOAST_SYRTIS_IMPORT_STARTED_MSG,
  TOAST_GRAPHDB_IMPORT_STARTED_MSG,
  RUN_GRAPHDB_IMPORT_ERROR_MSG
} from '../../../core/message/message.constant';
import { StatusChecker } from '../../../shared/components/status-checker/status-checker';
import { ToastService } from '../../../shared/toast/toast.service';
import { tap } from 'rxjs/operators';
import { SyrtisService } from '../../../core/service/syrtis.service';
import { MigrationEntityType } from './migration-entity-type';
import { GraphDBService } from '../../../core/service/graphdb.service';

@Component({
  selector: 'lrm-migration',
  templateUrl: './migration.component.html',
  styleUrls: ['./migration.component.scss']
})
export class MigrationComponent extends StatusChangeHandler implements OnInit, OnDestroy {
  /**
   * Subscription to the migration result files download request
   */
  downloadSub?: Subscription;
  /**
   * Indicates migration file download is in progress, to disable the download button
   */
  downloadInProgress = false;
  downloadAvailable = false;
  /**
   * Referent status to check if syrtis import is allowed
   */
  syrtisCheckStatus = new ProjectStatus(ProjectStage.SYRTIS_IMPORT, StageStatus.IN_PROGRESS);
  /**
   * Result for the syrtis import change verification
   */
  syrtisStatusResult: StatusChecker | null = {
    allowed: false,
    initialStatus: new ProjectStatus(ProjectStage.CREATED, StageStatus.IN_PROGRESS),
    requestedStatus: new ProjectStatus(ProjectStage.SYRTIS_IMPORT, StageStatus.IN_PROGRESS)
  };

  /**
   * Entity types for the deduplication call
   */
  protected entityTypes: MigrationEntityType[] = Object.values(MigrationEntityType).filter(
    e => e !== MigrationEntityType.WORK
  ) as MigrationEntityType[];
  protected EntityTypeWork = MigrationEntityType.WORK;
  @Input() project?: Project;
  @Input() migrationStats?: MigrationStatistics[];
  @Input() syrtisImport = false;

  constructor(
    private readonly com3tService: Com3tService,
    private readonly syrtisService: SyrtisService,
    private readonly graphDBService: GraphDBService,
    private readonly toasterService: ToastService,
    private readonly modalService: ModalService
  ) {
    super(new ProjectStatus(ProjectStage.EXPORT, StageStatus.IN_PROGRESS));
  }

  ngOnInit(): void {
    this.initDownloadExport();
  }

  ngOnDestroy(): void {
    unsubscribe(this.downloadSub);
  }

  initDownloadExport(): void {
    if (this.project?.identifier) {
      this.com3tService
        .isMigrationExportAvailable(this.project.identifier)
        .subscribe(available => (this.downloadAvailable = available));
    }
  }

  runDeduplication(type: MigrationEntityType): void {
    if (this.project) {
      this.com3tService
        .runDeduplication(this.project.identifier, type)
        .pipe(
          tap(() => this.toasterService.success(TOAST_DEDUPLICATION_STARTED_MSG)),
          catchError((e: HttpErrorResponse) => this.handleError(e, RUN_DUPLICATION_ERROR_MSG))
        )
        .subscribe();
    }
  }

  runExport(withSyrtisImport?: boolean): void {
    if (this.project) {
      this.com3tService
        .runExport(this.project.identifier, withSyrtisImport)
        .pipe(
          tap(() => this.toasterService.success(TOAST_EXPORT_STARTED_MSG)),
          catchError((e: HttpErrorResponse) => this.handleError(e, RUN_EXPORT_ERROR_MSG))
        )
        .subscribe();
    }
  }

  runSyrtisImport(): void {
    if (this.project) {
      this.syrtisService
        .runSyrtisImport(this.project.identifier)
        .pipe(
          tap(() => this.toasterService.success(TOAST_SYRTIS_IMPORT_STARTED_MSG)),
          catchError((e: HttpErrorResponse) => this.handleError(e, RUN_SYRTIS_IMPORT_ERROR_MSG))
        )
        .subscribe();
    }
  }

  runGraphDBImport(): void {
    if (this.project) {
      this.modalService.selectGraphDBRepository().result.then(
        (result: { repositoryId: string; clearRepository: boolean }) => {
          if (result) {
            this.graphDBService
              .runGraphDBImport(
                this.project!.identifier,
                result.repositoryId,
                result.clearRepository
              )
              .pipe(
                tap(() => this.toasterService.success(TOAST_GRAPHDB_IMPORT_STARTED_MSG)),
                catchError((e: HttpErrorResponse) =>
                  this.handleError(e, RUN_GRAPHDB_IMPORT_ERROR_MSG)
                )
              )
              .subscribe();
          }
        },
        () => {
          // Modal dismissed
        }
      );
    }
  }

  downloadMigrationResults(): void {
    if (this.project?.identifier) {
      this.downloadInProgress = true;
      this.downloadSub = this.com3tService
        .downloadMigrationResults(this.project.identifier)
        .pipe(
          catchError((e: HttpErrorResponse) =>
            this.handleError(e, DOWNLOAD_MIGRATION_RESULTS_ERROR_MSG)
          ),
          finalize(() => (this.downloadInProgress = false))
        )
        .subscribe();
    }
  }

  isDownloadDisabled(): boolean {
    return this.downloadInProgress || !this.downloadAvailable;
  }

  handleError(e: HttpErrorResponse, backUpMessage: string): Observable<undefined> {
    this.modalService.error(e?.error || e?.message || backUpMessage);
    return of(undefined);
  }
}
