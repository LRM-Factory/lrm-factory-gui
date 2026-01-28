import { Component, EventEmitter, Input, OnChanges, Output } from '@angular/core';
import { StorageObject } from '../../../core/model/storage/storage-object';
import { faDownload, faTrash } from '@fortawesome/free-solid-svg-icons';
import { FileAction } from './file-action';
import { IconDefinition } from '@fortawesome/free-brands-svg-icons';
import { FileActionType } from './file-action-type';

@Component({
  selector: 'lrm-files-table',
  templateUrl: './files-table.component.html',
  styleUrls: ['./files-table.component.scss']
})
export class FilesTableComponent implements OnChanges {
  faTrash: IconDefinition = faTrash;
  faDownload: IconDefinition = faDownload;

  /** List of storage objects displayed */
  displayedStorageObjects: StorageObject[] = [];

  /**
   * For pagination - total number of storage objects
   */
  total = 0;

  /**
   * Current page
   */
  currentPage = 1;
  /**
   * Current number of storage per page, defined by the select
   */
  pageSize = 10;

  /**
   * Array with all the storage Objects to display
   */
  @Input() storageObjects: StorageObject[] = [];

  /**
   * Event emitter for actions on one single storage object
   */
  @Output() fileAction = new EventEmitter<FileAction>(undefined);

  ngOnChanges(): void {
    this.refreshList();
  }

  refreshList(): void {
    // Resolve pagination, for matching results only
    this.displayedStorageObjects = this.storageObjects.slice(
      (this.currentPage - 1) * this.pageSize,
      (this.currentPage - 1) * this.pageSize + this.pageSize
    );
    this.total = this.storageObjects.length;
  }

  humanFileSize(size: number, si = false, dp = 1): string {
    const thresh = si ? 1000 : 1024;

    if (Math.abs(size) < thresh) {
      return size + ' B';
    }

    const units = si
      ? ['kB', 'MB', 'GB', 'TB', 'PB', 'EB', 'ZB', 'YB']
      : ['KiB', 'MiB', 'GiB', 'TiB', 'PiB', 'EiB', 'ZiB', 'YiB'];
    let u = -1;
    const r = 10 ** dp;

    do {
      size /= thresh;
      ++u;
    } while (Math.round(Math.abs(size) * r) / r >= thresh && u < units.length - 1);

    return size.toFixed(dp) + ' ' + units[u];
  }

  deleteFile(obj: StorageObject): void {
    this.fileAction.emit(new FileAction(FileActionType.DELETE, obj));
  }

  downloadFile(obj: StorageObject): void {
    this.fileAction.emit(new FileAction(FileActionType.DOWNLOAD, obj));
  }
}
