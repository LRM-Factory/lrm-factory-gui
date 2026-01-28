import { Observable, of } from 'rxjs';
import {
  FILE_DOWNLOAD_EMPTY_ERROR_MSG,
  FILE_DOWNLOAD_MAIN_ERROR_MSG,
  TOAST_FILES_DOWNLOAD_SUCCESS_MSG
} from '../message/message.constant';
import { StorageObjectNames } from '../../projects/project/project.constant';
import { StorageObjectType } from '../model/storage/storage-object-type';
import { generateDownloadFileName } from '../utils/file.utils';
import { HttpErrorResponse } from '@angular/common/http';
import { ToastService } from '../../shared/toast/toast.service';
import { IFileSaver } from './file-saver.interface';
import { ModalService } from '../../shared/modals/modal.service';

export class DownloadService {
  constructor(
    protected readonly toastService: ToastService,
    protected readonly modalService: ModalService,
    protected readonly fileSaver: IFileSaver
  ) {}

  public download(
    projectId: string,
    blobPart: Blob,
    type: StorageObjectType,
    defaultName: string
  ): void {
    if (blobPart) {
      if (blobPart.size === 0) {
        throw Error(FILE_DOWNLOAD_EMPTY_ERROR_MSG);
      } else {
        const blob = new Blob([blobPart], { type: 'application/octet-stream' });
        const prefix: string = StorageObjectNames.get(type) || defaultName;
        const fileName = generateDownloadFileName(`${prefix}_${projectId.substring(0, 8)}`);
        this.fileSaver.saveAs(blob, fileName);
        this.toastService.success(TOAST_FILES_DOWNLOAD_SUCCESS_MSG);
      }
    }
  }

  handleDownloadError(err: HttpErrorResponse | string, msgError404: string): Observable<undefined> {
    console.error(err);
    let message: string = FILE_DOWNLOAD_MAIN_ERROR_MSG;
    if (typeof err === 'string') {
      message = err;
    } else if (err.status == 404 || err.statusText == 'Not Found') {
      message = msgError404;
    }
    this.modalService.error(message);
    return of(undefined);
  }
}
