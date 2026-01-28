import { Component } from '@angular/core';
import { FileConfigurationComponent } from '../../../shared/components/file-configuration/file-configuration.component';

@Component({
  selector: 'lrm-rules',
  templateUrl: './rules.component.html',
  styleUrls: ['./rules.component.scss']
})
export class RulesComponent extends FileConfigurationComponent {}
