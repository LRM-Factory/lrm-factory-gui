import { Component } from '@angular/core';
import { FileConfigurationComponent } from '../../../shared/components/file-configuration/file-configuration.component';

@Component({
  selector: 'lrm-source',
  templateUrl: './source.component.html',
  styleUrls: ['./source.component.scss']
})
export class SourceComponent extends FileConfigurationComponent {}
