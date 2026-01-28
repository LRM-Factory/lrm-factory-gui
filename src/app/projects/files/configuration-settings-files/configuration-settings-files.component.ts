import { Component, Input } from '@angular/core';
import { StorageObject } from '../../../core/model/storage/storage-object';
import { Project } from '../../../core/model/project/project';
import { faCloudArrowUp } from '@fortawesome/free-solid-svg-icons';
import { StorageObjectType } from '../../../core/model/storage/storage-object-type';
import { catchError, Observable, of } from 'rxjs';
import { StorageObjectService } from '../../../core/service/storage-object.service';
import { FileActionType } from '../../../shared/components/files-table/file-action-type';
import { FileAction } from '../../../shared/components/files-table/file-action';
import { tap } from 'rxjs/operators';
import { getCleanStringValue } from '../../../core/utils/string.utils';
import { ModalService } from '../../../shared/modals/modal.service';
import {
  CONFIRM_DELETE_FILE_MSG,
  DELETE_FILE_ERROR_MSG,
  TOAST_FILE_DELETED_MSG
} from '../../../core/message/message.constant';
import { ToastService } from '../../../shared/toast/toast.service';
import { HttpErrorResponse } from '@angular/common/http';
import { IStorageObjectInfo } from '../../../core/model/storage/storage-object-info.interface';

@Component({
  selector: 'lrm-configuration-settings-files',
  templateUrl: './configuration-settings-files.component.html',
  styleUrls: ['./configuration-settings-files.component.scss']
})
export class ConfigurationSettingsFilesComponent {
  protected readonly faCloudArrowUp = faCloudArrowUp;

  @Input()
  storageObjects: StorageObject[] = [];

  @Input()
  project?: Project;

  @Input()
  title = '';

  @Input()
  storageObjectType: StorageObjectType | undefined = StorageObjectType.SOURCES;

  constructor(
    public readonly storageObjectService: StorageObjectService,
    private readonly modalService: ModalService,
    private readonly toastService: ToastService
  ) {}

  selectFileToUpload(selectDirectory?: boolean): void {
    if (this.project?.identifier && this.storageObjectType) {
      this.modalService.uploadFile({
        projectId: this.project.identifier,
        storageObjectType: this.storageObjectType,
        selectDirectory,
        action: () => this.refresh()
      });
    }
  }

  refresh(): Observable<void> {
    if (this.project?.identifier && this.storageObjectType) {
      this.storageObjectService
        .list(this.project.identifier, this.storageObjectType)
        .subscribe(storageObjectResult => (this.storageObjects = storageObjectResult));
    }
    return of(undefined);
  }

  performAction({ type, data }: FileAction): void {
    if (type === FileActionType.DELETE) {
      this.showConfirmDeleteModal(data);
    }
    if (type == FileActionType.DOWNLOAD) {
      this.download(data);
    }
  }

  private showConfirmDeleteModal(obj?: StorageObject): void {
    if (!obj) {
      return;
    }
    this.modalService.confirm(CONFIRM_DELETE_FILE_MSG, () => this.delete(obj));
  }

  private delete(obj?: StorageObject): Observable<void> {
    if (obj?.fileName && this.project?.identifier && this.storageObjectType) {
      return this.storageObjectService
        .delete(
          this.project.identifier,
          obj.fileName,
          this.storageObjectType,
          getCleanStringValue(obj?.versionId)
        )
        .pipe(
          tap(() => {
            this.toastService.success(TOAST_FILE_DELETED_MSG);
            return this.refresh();
          }),
          catchError((err: HttpErrorResponse) => {
            this.modalService.error(DELETE_FILE_ERROR_MSG, err);
            return of(undefined);
          })
        );
    }
    return of(undefined);
  }

  private download(storageObject?: StorageObject): void {
    if (storageObject && this.project?.identifier && this.storageObjectType) {
      const info: IStorageObjectInfo = {
        projectId: this.project.identifier,
        storageObjectType: this.storageObjectType,
        objectName: storageObject.fileName
      };
      this.storageObjectService.downloadOne(info).subscribe();
    }
  }
}
