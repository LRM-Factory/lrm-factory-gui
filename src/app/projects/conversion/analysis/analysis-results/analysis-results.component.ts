import { Component, Input } from '@angular/core';
import { Project } from '../../../../core/model/project/project';
import { NgIf } from '@angular/common';
import { AnalysisStatistics } from '../../../../core/model/analysis/analysis-statistics';
import { AnalysisResultComponent } from './analysis-result/analysis-result.component';
import { tap } from 'rxjs/operators';
import { StatusCheckerComponent } from '../../../../shared/components/status-checker/status-checker.component';
import { StatusChangeHandler } from '../../../../shared/components/status-checker/status-change-checker/status-change-handler';
import { StatusChecker } from '../../../../shared/components/status-checker/status-checker';
import { ProjectStage } from '../../../../core/model/status/project-stage';
import { StageStatus } from '../../../../core/model/status/stage-status';
import { ProjectStatus } from '../../../../core/model/status/project-status';
import { Com3tService } from '../../../../core/service/com3t.service';

@Component({
  selector: 'lrm-analysis-results',
  standalone: true,
  imports: [NgIf, AnalysisResultComponent, StatusCheckerComponent],
  templateUrl: './analysis-results.component.html',
  styleUrl: './analysis-results.component.scss'
})
export class AnalysisResultsComponent extends StatusChangeHandler {
  private _project?: Project;
  /**
   * Time Interval in ms for every update on project status
   */
  readonly STATUS_CHECKER_TIMER = 30000;
  statistics?: AnalysisStatistics;

  get project(): Project | undefined {
    return this._project;
  }

  @Input() set project(project: Project | undefined) {
    this._project = project;
    this.initStatistics();
  }

  constructor(private readonly com3tService: Com3tService) {
    super(new ProjectStatus(ProjectStage.ANALYSIS, StageStatus.IN_PROGRESS));
  }

  initStatistics(): void {
    if (this.project?.identifier && !this.analysisInProgress() && !this.analysisNotStarted()) {
      this.com3tService
        .getStatistics(this.project.identifier)
        .pipe(tap((result: AnalysisStatistics) => (this.statistics = result)))
        .subscribe();
    } else {
      this.statistics = undefined;
    }
  }

  analysisInProgress(): boolean {
    return (
      !!this.statusChangeResult?.initialStatus &&
      (ProjectStatus.compare(this.statusChangeResult.initialStatus, {
        stage: ProjectStage.ANALYSIS,
        status: StageStatus.IN_PROGRESS
      }) ||
        ProjectStatus.compare(this.statusChangeResult.initialStatus, {
          stage: ProjectStage.LOADING_FILES,
          status: StageStatus.IN_PROGRESS
        }))
    );
  }

  analysisNotStarted(): boolean {
    const isCreated: boolean = ProjectStatus.compare(this.statusChangeResult?.initialStatus, {
      stage: ProjectStage.CREATED,
      status: StageStatus.DONE
    });
    return !this.statusChangeResult || isCreated;
  }

  override updateStatusChangeResult(statusChangeResult?: StatusChecker | null): void {
    super.updateStatusChangeResult(statusChangeResult);
    this.initStatistics();
  }
}
