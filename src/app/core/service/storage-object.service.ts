import { Inject, Injectable } from '@angular/core';
import { HttpClient, HttpErrorResponse, HttpParams } from '@angular/common/http';
import { catchError, Observable, of } from 'rxjs';
import { StorageObjectType } from '../model/storage/storage-object-type';
import { StorageObject } from '../model/storage/storage-object';
import { StorageObjectUrl } from '../model/storage/storage-object-url';
import { IStorageObjectInfo } from '../model/storage/storage-object-info.interface';
import { FileSaver, IFileSaver } from './file-saver.interface';
import { tap } from 'rxjs/operators';
import {
  FILE_DOWNLOAD_MAIN_ERROR_MSG,
  FILE_DOWNLOAD_NOT_FOUND_ERROR_MSG,
  FILES_DOWNLOAD_NOT_FOUND_ERROR_MSG,
  TOAST_FILE_DOWNLOAD_SUCCESS_MSG,
  TOAST_FILES_DOWNLOAD_STARTED_MSG
} from '../message/message.constant';
import { ToastService } from '../../shared/toast/toast.service';
import { ModalService } from '../../shared/modals/modal.service';
import { DownloadService } from './download.service';

@Injectable({ providedIn: 'root' })
export class StorageObjectService extends DownloadService {
  url = '/api/rest/v1/projects';

  constructor(
    private readonly httpClient: HttpClient,
    toastService: ToastService,
    modalService: ModalService,
    @Inject(FileSaver) fileSaver: IFileSaver
  ) {
    super(toastService, modalService, fileSaver);
  }

  public list(
    projectId: string,
    storageObjectType: StorageObjectType,
    path?: string
  ): Observable<StorageObject[]> {
    let params = new HttpParams().set('storageObjectType', storageObjectType);
    if (path) {
      params = params.set('path', path);
    }

    return this.httpClient.get<StorageObject[]>(`${this.url}/${projectId}/objects`, { params });
  }

  public presignedObjectUrl(
    projectId: string,
    objectName: string,
    storageObjectType: StorageObjectType
  ): Observable<StorageObjectUrl> {
    const params = new HttpParams()
      .set('objectName', objectName)
      .set('storageObjectType', storageObjectType);
    return this.httpClient.get<StorageObjectUrl>(`${this.url}/${projectId}/urls`, { params });
  }

  /**
   * Retrieves the url for the requested object download and start the download
   * @param info the storage object information
   */
  downloadOne(info: IStorageObjectInfo): Observable<StorageObjectUrl | undefined> {
    const { projectId, storageObjectType, objectName } = info;
    const params = new HttpParams()
      .set('objectName', objectName)
      .set('storageObjectType', storageObjectType);

    return this.httpClient
      .get<StorageObjectUrl>(`${this.url}/${projectId}/download-urls`, { params })
      .pipe(
        tap(({ url }) => this.fileSaver.saveAs(url, objectName)),
        tap(() => this.toastService.success(TOAST_FILE_DOWNLOAD_SUCCESS_MSG)),
        catchError((err: HttpErrorResponse) => this.catchDownloadError(err))
      );
  }

  /**
   * Downloads requested storage objects as one single zip file.
   *
   * @param projectId the identifier of the project
   * @param objectNames the names of the storage objects to download
   * @param storageObjectType the type of storage objects to download
   */
  downloadMulti(
    projectId: string,
    objectNames: string[],
    storageObjectType: StorageObjectType
  ): Observable<unknown> {
    this.toastService.success(TOAST_FILES_DOWNLOAD_STARTED_MSG);
    return this.httpClient
      .post(`${this.url}/${projectId}/download-multiple`, objectNames, {
        responseType: 'blob',
        headers: { 'Accept': 'application/octet-stream' }
      })
      .pipe(
        tap((blobPart: Blob) =>
          this.download(projectId, blobPart, storageObjectType, 'lrm-objects')
        ),
        catchError((err: HttpErrorResponse | string) =>
          this.handleDownloadError(err, FILES_DOWNLOAD_NOT_FOUND_ERROR_MSG)
        )
      );
  }

  public delete(
    projectId: string,
    objectName: string,
    storageObjectType: StorageObjectType,
    versionId?: string
  ): Observable<void> {
    let params = new HttpParams()
      .set('objectName', objectName)
      .set('storageObjectType', storageObjectType);
    if (versionId) params = params.set('versionId', versionId);
    return this.httpClient.delete<void>(`${this.url}/${projectId}/objects`, { params });
  }

  private catchDownloadError(err: HttpErrorResponse): Observable<undefined> {
    console.error(err);
    if (err.status === 404) {
      this.modalService.error(FILE_DOWNLOAD_NOT_FOUND_ERROR_MSG);
    } else {
      this.modalService.error(FILE_DOWNLOAD_MAIN_ERROR_MSG);
    }
    return of(undefined);
  }
}
