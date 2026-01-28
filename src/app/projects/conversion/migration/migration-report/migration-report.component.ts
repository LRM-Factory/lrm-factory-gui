import { Component, Input } from '@angular/core';
import { MigrationStatistics } from '../../../../core/model/migration/migration-statistics';
import { NgClass, NgForOf } from '@angular/common';

@Component({
  selector: 'lrm-migration-report',
  standalone: true,
  imports: [NgForOf, NgClass],
  templateUrl: './migration-report.component.html',
  styleUrl: './migration-report.component.scss'
})
export class MigrationReportComponent {
  @Input() stats?: MigrationStatistics[] = [];
}
