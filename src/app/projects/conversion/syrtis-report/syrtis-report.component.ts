import { Component, Input, OnInit } from '@angular/core';
import { SyrtisService } from '../../../core/service/syrtis.service';
import { finalize } from 'rxjs';
import { SyrtisImportReport } from './syrtis-import-report';
import { Project } from '../../../core/model/project/project';
import { faRefresh } from '@fortawesome/free-solid-svg-icons';
import { IconDefinition } from '@fortawesome/free-brands-svg-icons';
import { tap } from 'rxjs/operators';

@Component({
  selector: 'lrm-syrtis-report',
  templateUrl: './syrtis-report.component.html',
  styleUrl: './syrtis-report.component.scss'
})
export class SyrtisReportComponent implements OnInit {
  refreshIcon: IconDefinition = faRefresh;
  refreshing = false;
  syrtisReport: SyrtisImportReport | null | undefined;

  @Input() project?: Project;

  constructor(private readonly syrtisService: SyrtisService) {}

  ngOnInit(): void {
    this.initReport();
  }

  initReport(): void {
    this.syrtisReport = undefined;
    if (this.project?.syrtisImportIdentifier) {
      this.refreshing = true;
      this.syrtisService
        .getSyrtisImport(this.project.syrtisImportIdentifier)
        .pipe(
          tap(r => (this.syrtisReport = r)),
          finalize(() => (this.refreshing = false))
        )
        .subscribe();
    }
  }
}
