import { Component } from '@angular/core';
import { FileConfigurationComponent } from '../../../shared/components/file-configuration/file-configuration.component';

@Component({
  selector: 'lrm-incoming',
  templateUrl: './incoming.component.html',
  styleUrls: ['./incoming.component.scss']
})
export class IncomingComponent extends FileConfigurationComponent {}
