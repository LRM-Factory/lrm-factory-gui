import { Component, Input, OnInit } from '@angular/core';
import { Project } from '../../../core/model/project/project';
import { Com3tService } from '../../../core/service/com3t.service';
import { catchError, of } from 'rxjs';
import { HttpErrorResponse } from '@angular/common/http';
import { ModalService } from '../../../shared/modals/modal.service';
import {
  RUN_MIGRATION_ERROR_MSG,
  TOAST_RUN_MIGRATION_STARTED_MSG
} from '../../../core/message/message.constant';
import { ToastService } from '../../../shared/toast/toast.service';
import { tap } from 'rxjs/operators';
import { StatusChangeHandler } from '../../../shared/components/status-checker/status-change-checker/status-change-handler';
import { ProjectStage } from '../../../core/model/status/project-stage';
import { StageStatus } from '../../../core/model/status/stage-status';
import { ProjectStatus } from '../../../core/model/status/project-status';
import { AnalysisUnmappedVariable } from '../../../core/model/analysis/analysis-unmapped-variable';
import { isCollectionPopulated } from '../../../core/utils/collection.utils';
import { faCircleQuestion, faTriangleExclamation } from '@fortawesome/free-solid-svg-icons';
import { AnalysisUnresolvedVariables } from '../../../core/model/analysis/analysis-unresolved-variables';
import { AnalysisUnknownVariable } from '../../../core/model/analysis/analysis-unknown-variable';

@Component({
  selector: 'lrm-analysis',
  templateUrl: './analysis.component.html',
  styleUrls: ['./analysis.component.scss']
})
export class AnalysisComponent extends StatusChangeHandler implements OnInit {
  activeNav = 1;
  alertMappedICon = faTriangleExclamation;
  unknownIcon = faCircleQuestion;
  showUnmappedVariables = false;

  @Input()
  project?: Project;
  unmappedStatistics?: AnalysisUnmappedVariable[];
  unknownStatistics?: AnalysisUnknownVariable[];

  constructor(
    protected com3tService: Com3tService,
    private readonly modalService: ModalService,
    private readonly toastService: ToastService
  ) {
    super(new ProjectStatus(ProjectStage.CONVERSION, StageStatus.IN_PROGRESS));
  }

  ngOnInit(): void {
    if (this.project?.identifier) {
      this.com3tService
        .getUnmappedVariables(this.project.identifier)
        .pipe(
          tap((metadata: AnalysisUnresolvedVariables) => {
            this.unmappedStatistics = metadata.unmapped ?? [];
            this.unknownStatistics = metadata.unknown ?? [];
          })
        )
        .subscribe();
    }
  }

  runMigration() {
    if (this.project) {
      this.com3tService
        .runMigration(this.project.identifier)
        .pipe(
          tap(() => this.toastService.success(TOAST_RUN_MIGRATION_STARTED_MSG)),
          catchError((err: HttpErrorResponse) => {
            this.modalService.error(RUN_MIGRATION_ERROR_MSG, err);
            return of(undefined);
          })
        )
        .subscribe();
    }
  }

  hasUnmappedStatistics(): boolean {
    return isCollectionPopulated(this.unmappedStatistics);
  }

  hasUnknownStatistics(): boolean {
    return isCollectionPopulated(this.unknownStatistics);
  }
}
