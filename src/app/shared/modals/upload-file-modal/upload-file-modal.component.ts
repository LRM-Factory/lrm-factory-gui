import { Component, OnDestroy } from '@angular/core';
import { NgbActiveModal, NgbModalModule, NgbProgressbar } from '@ng-bootstrap/ng-bootstrap';
import { UploadService } from './upload.service';
import { StorageObjectService } from '../../../core/service/storage-object.service';
import { StorageObjectType } from '../../../core/model/storage/storage-object-type';
import { StorageObjectUrl } from '../../../core/model/storage/storage-object-url';
import {
  catchError,
  finalize,
  from,
  last,
  mergeMap,
  Observable,
  of,
  Subscription,
  switchMap
} from 'rxjs';
import { tap } from 'rxjs/operators';
import {
  HttpErrorResponse,
  HttpEvent,
  HttpEventType,
  HttpProgressEvent
} from '@angular/common/http';
import { NgClass, NgIf } from '@angular/common';
import { ToastService } from '../../toast/toast.service';
import {
  FILE_UPLOAD_ERROR_MSG,
  TOAST_FILE_UPLOAD_ERROR_MSG,
  TOAST_FILE_UPLOAD_SUCCESS_MSG
} from '../../../core/message/message.constant';
import { calculateUploadProgress } from '../../../core/utils/file.utils';
import { ModalService } from '../modal.service';
import { faRectangleXmark, faRotateRight } from '@fortawesome/free-solid-svg-icons';
import { FaIconComponent } from '@fortawesome/angular-fontawesome';
import { FileUploadStatus } from './file-upload-status';
import { FileUpload } from './file-upload';
import { unsubscribe } from '../../../core/utils/rxjs.utils';

@Component({
  selector: 'lrm-upload-file-modal',
  standalone: true,
  imports: [NgbModalModule, NgbProgressbar, NgIf, FaIconComponent, NgClass],
  templateUrl: './upload-file-modal.component.html',
  styleUrls: ['./upload-file-modal.component.scss']
})
export class UploadFileModalComponent implements OnDestroy {
  protected readonly faRotateRight = faRotateRight;
  protected readonly faTrashCan = faRectangleXmark;

  error = false;
  fileQueue: Observable<unknown> | null = null;
  fileQueueSubscription: Subscription | null = null;

  /**
   * Number of simultaneous downloadc
   */
  readonly MAX_CONCUR_DOWNLOADS = 1;
  /**
   * Activates / deactivate the mode directory for the input file
   */
  selectDirectory?: boolean;
  /**
   * Identifier of the project associated with the uploading objects
   */
  projectId = '';
  /**
   * Type of storage objects being uploaded
   */
  storageObjectType = StorageObjectType.SOURCES;
  /**
   * Optional action to trigger after the uploading succeeded
   */
  action: () => Observable<unknown> = () => of(undefined);

  /**
   * List of file uploads, generated from the input file selection
   */
  fileUploads: FileUpload[] = [];

  get failedFiles(): FileUpload[] {
    return this.fileUploads.filter(f => f.status === FileUploadStatus.FAILED);
  }

  constructor(
    public readonly modal: NgbActiveModal,
    private uploadService: UploadService,
    private storageObjectService: StorageObjectService,
    private readonly toastService: ToastService,
    private readonly modalService: ModalService
  ) {}

  ngOnDestroy(): void {
    unsubscribe(this.fileQueueSubscription);
  }

  uploadFile(fileUpload?: FileUpload): Observable<unknown> {
    if (fileUpload?.file) {
      // Init progress so it starts showing in the ui
      fileUpload.progress = 0;
      // Reset status - this could be a retry after a failed attempt
      fileUpload.status = FileUploadStatus.IN_QUEUE;

      const { file } = fileUpload;

      return (
        this.storageObjectService
          // Get the upload url from the back
          .presignedObjectUrl(this.projectId, file.name, this.storageObjectType)
          .pipe(
            // Switch to uploading the file, returning the stream of upload progress events
            switchMap((objectUrl: StorageObjectUrl) =>
              this.uploadService.uploadFile(objectUrl.url, file)
            ),
            // Update the file upload state based on upload events
            tap((event: HttpEvent<unknown>) => this.updateFileUpload(fileUpload, event)),
            last(),
            tap(() => this.onFileUploadSuccess(fileUpload)),
            catchError((err: HttpErrorResponse) => this.onFileUploadError(fileUpload, err)),
            finalize(() => {
              fileUpload.progress = undefined;
            })
          )
      );
    } else {
      this.error = true;
      return of(undefined);
    }
  }

  private updateFileUpload(fileUpload: FileUpload, event: HttpEvent<unknown>): void {
    // Filter upload progress events only
    if (event.type === HttpEventType.UploadProgress) {
      // Update progress
      fileUpload.progress = calculateUploadProgress(event as HttpProgressEvent);
    }
  }

  /**
   * Callback called after a single object was successfully uploaded
   *
   * @param fileUpload the object uploaded
   * @private
   */
  private onFileUploadSuccess(fileUpload: FileUpload): void {
    this.removeFile(fileUpload);
  }

  /**
   * Callback called after a single object upload triggered an error
   *
   * @param fileUpload the object upload that produced an error
   * @param err the error
   * @private
   */
  private onFileUploadError(fileUpload: FileUpload, err: HttpErrorResponse): Observable<void> {
    fileUpload.status = FileUploadStatus.FAILED;
    fileUpload.progress = undefined;
    this.toastService.error(
      `ERROR at uploading file ${fileUpload.file.name}: Status: ${err.statusText || err}`
    );
    return of(undefined);
  }

  retryFile(fileUpload: FileUpload): void {
    // Prepare the observable for the upload
    const obs = this.uploadFile(fileUpload).pipe(
      switchMap(() => this.action()),
      tap(() => this.onSuccess()),
      catchError((err: HttpErrorResponse) => this.onError(FILE_UPLOAD_ERROR_MSG, err))
    );
    if (!this.fileQueueSubscription?.closed) {
      // If an upload is already in subscription, add it to the list
      this.fileQueueSubscription?.add(obs.subscribe());
    } else {
      // Create a new subscription from this observable
      this.fileQueueSubscription = obs.subscribe();
    }
  }

  /**
   * Callback for the end of all the upload in the list, in case of success
   *
   * @private
   */
  onSuccess(): void {
    if (!this.fileUploads?.length) {
      // Only close the modal if no error, so the user can choose what to do with the file uploads
      this.toastService.success(TOAST_FILE_UPLOAD_SUCCESS_MSG);
      this.modal.dismiss('Action done');
    } else if (this.failedFiles?.length) {
      this.toastService.error(TOAST_FILE_UPLOAD_ERROR_MSG);
    }
  }

  /**
   * Callback when some error occurred during the upload of all the files
   * Will open another modal to display an error message
   *
   * @param msg Message to add to the error
   * @param error original error object
   */
  onError(msg: string, error: HttpErrorResponse): Observable<unknown> {
    this.modal.dismiss('Upload failed');
    this.modalService.error(msg, `Status: ${error.statusText}`);
    return of(undefined);
  }

  /**
   * Adds the files selected by the user (from the input file element)
   *
   * @param files the file to add to the list of object to upload
   */
  addFiles({ files }: HTMLInputElement): void {
    if (files?.length) {
      // Force change detection by creating a new array, mapping the new files into FileUploads
      this.fileUploads = [
        ...this.fileUploads,
        ...Array.from(files).map((f: File) => new FileUpload(f))
      ];
    }
  }

  removeFile(file: FileUpload): void {
    this.fileUploads = this.fileUploads.filter(f => f !== file);
  }

  /**
   * Triggers the upload for all the selected files
   */
  startUpload(): void {
    this.fileQueue = from(this.fileUploads).pipe(
      mergeMap((file: FileUpload) => this.uploadFile(file), this.MAX_CONCUR_DOWNLOADS),
      last(),
      // Perform last action after all the uploads and handled errors
      switchMap(() => this.action()),
      tap(() => this.onSuccess()),
      catchError((err: HttpErrorResponse) => this.onError(FILE_UPLOAD_ERROR_MSG, err))
    );
    this.fileQueueSubscription = this.fileQueue.subscribe();
  }

  canUpload(): boolean {
    return this.fileUploads?.length > 0 && !this.isSomeUploadInProgress();
  }

  getFailedMessage(): string {
    const countFailed = this.fileUploads.filter(this.hasUploadFailed).length;
    const plural = countFailed > 1 ? 's' : '';
    return `Warning: ${countFailed} file upload${plural} failed!`;
  }

  hasSomeUploadFailed(): boolean {
    return this.fileUploads.some(this.hasUploadFailed);
  }

  hasUploadFailed(fileUpload: FileUpload): boolean {
    return fileUpload.status === FileUploadStatus.FAILED;
  }

  isSomeUploadInProgress(): boolean {
    // When an upload is in progress, input should be disabled
    return this.fileUploads.some(this.isUploadInProgress);
  }

  isUploadInProgress(fileUpload: FileUpload): boolean {
    return fileUpload.progress !== undefined;
  }

  cancel(): void {
    unsubscribe(this.fileQueueSubscription);
    this.modal.dismiss('CANCELLED BY CLICK');
  }
}
