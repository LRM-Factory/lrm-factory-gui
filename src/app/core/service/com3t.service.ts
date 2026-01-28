import { catchError, Observable } from 'rxjs';
import { HttpClient, HttpErrorResponse, HttpParams } from '@angular/common/http';
import { Inject, Injectable } from '@angular/core';
import { Job } from '../model/job/job';
import { MigrationStatistics } from '../model/migration/migration-statistics';
import { map, tap } from 'rxjs/operators';
import { FileSaver, IFileSaver } from './file-saver.interface';
import { ToastService } from '../../shared/toast/toast.service';
import { ModalService } from '../../shared/modals/modal.service';
import {
  MIGRATION_RESULTS_DOWNLOAD_NOT_FOUND_ERROR_MSG,
  TOAST_FILES_DOWNLOAD_STARTED_MSG
} from '../message/message.constant';
import { StorageObjectType } from '../model/storage/storage-object-type';
import { DownloadService } from './download.service';
import { GlobalUtils } from '../utils/global.utils';
import { AnalysisStatistics } from '../model/analysis/analysis-statistics';
import { Statistics } from '../model/analysis/statistics';
import { AnalysisUnresolvedVariables } from '../model/analysis/analysis-unresolved-variables';

@Injectable({ providedIn: 'root' })
export class Com3tService extends DownloadService {
  url = '/api/rest/v1/projects';

  constructor(
    private readonly httpClient: HttpClient,
    toastService: ToastService,
    modalService: ModalService,
    @Inject(FileSaver) fileSaver: IFileSaver
  ) {
    super(toastService, modalService, fileSaver);
  }

  runAnalysis(projectId: string): Observable<void> {
    return this.httpClient.post<void>(`${this.url}/${projectId}/action/start-analysis`, {});
  }

  runMigration(projectId: string): Observable<void> {
    return this.httpClient.post<void>(`${this.url}/${projectId}/action/start-migration`, {});
  }

  runDeduplication(projectId: string, entityType: string): Observable<void> {
    const params = new HttpParams().set('entityType', entityType);
    return this.httpClient.post<void>(
      `${this.url}/${projectId}/action/start-deduplication`,
      {},
      { params }
    );
  }

  runExport(projectId: string, withSyrtisImport = false): Observable<void> {
    const params: HttpParams = new HttpParams().set(
      'withSyrtisImport',
      GlobalUtils.booleanToString(withSyrtisImport)
    );
    return this.httpClient.post<void>(
      `${this.url}/${projectId}/action/start-export`,
      {},
      { params }
    );
  }

  getJobs(projectId: string): Observable<Job[]> {
    return this.httpClient.get<Job[]>(`${this.url}/${projectId}/jobs`);
  }

  getMigrationReports(projectId: string): Observable<MigrationStatistics[]> {
    return this.httpClient.get<MigrationStatistics[]>(`${this.url}/${projectId}/migration-reports`);
  }

  getStatistics(projectId: string): Observable<AnalysisStatistics> {
    return this.httpClient
      .get<Statistics[]>(`${this.url}/${projectId}/statistics`)
      .pipe(map(AnalysisStatistics.buildFromStatistics));
  }

  getUnmappedVariables(projectId: string): Observable<AnalysisUnresolvedVariables> {
    return this.httpClient.get<AnalysisUnresolvedVariables>(
      `${this.url}/${projectId}/analysis/unresolved-variables`
    );
  }

  /**
   * Downloads the migration result files in one single zip file.
   * The zip comes within a stream, so it's not held in the memory, but copied chunk by chung directly into the disk.
   * @param projectId the identifier of the project
   */
  downloadMigrationResults(projectId: string): Observable<Blob | undefined> {
    this.toastService.success(TOAST_FILES_DOWNLOAD_STARTED_MSG);

    return this.httpClient
      .get(`${this.url}/${projectId}/migration-results`, {
        responseType: 'blob',
        headers: { 'Accept': 'application/octet-stream' }
      })
      .pipe(
        tap((blobPart: Blob) =>
          this.download(projectId, blobPart, StorageObjectType.RESULTS, 'results')
        ),
        catchError((err: HttpErrorResponse | string) =>
          this.handleDownloadError(err, MIGRATION_RESULTS_DOWNLOAD_NOT_FOUND_ERROR_MSG)
        )
      );
  }

  isMigrationExportAvailable(projectId: string): Observable<boolean> {
    return this.httpClient.get<boolean>(`${this.url}/${projectId}/export/available`);
  }
}
