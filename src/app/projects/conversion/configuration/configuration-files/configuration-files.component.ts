import { Component, EventEmitter, HostBinding, Input, Output } from '@angular/core';
import { StorageObject } from '../../../../core/model/storage/storage-object';
import { IconDefinition } from '@fortawesome/free-brands-svg-icons';
import { faFileArrowDown } from '@fortawesome/free-solid-svg-icons';
import { ObjectsDownload } from './objects-download';

@Component({
  selector: 'lrm-configuration-files',
  templateUrl: './configuration-files.component.html',
  styleUrl: './configuration-files.component.scss'
})
export class ConfigurationFilesComponent {
  downloadIcon: IconDefinition = faFileArrowDown;
  downloadTitle = 'Download selection';
  downloadInProgress = false;

  @Input() title = '';
  @Input() storageObjects: StorageObject[] = [];
  @Input() selectedObjects: StorageObject[] = [];
  @Input() multiple = true;

  @Output() selectedObjectsChange: EventEmitter<StorageObject[]> = new EventEmitter<
    StorageObject[]
  >();
  @Output() downloadObject: EventEmitter<ObjectsDownload> = new EventEmitter<ObjectsDownload>();

  /**
   * Give host element the class row
   */
  @HostBinding('class') className = 'row';

  constructor() {
    this.onDownloadComplete = this.onDownloadComplete.bind(this);
  }

  onKeyUp(event: KeyboardEvent) {
    if (event.key === 'Enter' || event.key === ' ') {
      this.emitDownloadEvent();
    }
  }

  emitDownloadEvent(): void {
    this.downloadInProgress = true;
    this.downloadObject.emit(new ObjectsDownload(this.selectedObjects, this.onDownloadComplete));
  }

  onDownloadComplete(): void {
    this.downloadInProgress = false;
  }
}
