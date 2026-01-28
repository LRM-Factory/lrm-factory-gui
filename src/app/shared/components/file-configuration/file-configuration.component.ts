import { Component, Input } from '@angular/core';
import { StorageObject } from '../../../core/model/storage/storage-object';
import { Project } from '../../../core/model/project/project';
import { StorageObjectType } from '../../../core/model/storage/storage-object-type';

@Component({
  selector: 'lrm-abstract-file-configuration',
  template: ''
})
export abstract class FileConfigurationComponent {
  @Input() title = '';
  @Input() storageObjectType?: StorageObjectType;
  @Input() storageObjects: StorageObject[] = [];
  @Input() project?: Project;
}
