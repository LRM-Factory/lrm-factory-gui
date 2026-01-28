import { Step } from '../../shared/components/stepper/step';
import { ProjectStatus } from '../../core/model/status/project-status';
import { ProjectStepDefinitions } from './project.constant';
import { StageStatus } from '../../core/model/status/stage-status';
import { ProjectStage } from '../../core/model/status/project-stage';
import { IStepFactory } from '../../shared/components/stepper/step-factory.interface';
import { Injectable } from '@angular/core';
import { ProjectStatusService } from '../../core/service/project-status.service';
import { Observable, of } from 'rxjs';
import { map } from 'rxjs/operators';
import { StepStatus } from '../../shared/components/stepper/step-status';

@Injectable()
export class ProjectStepFactory implements IStepFactory<string> {
  constructor(private readonly projectStatusService: ProjectStatusService) {}
  getSteps(projectId?: string): Observable<Step[]> {
    if (!projectId) {
      return of([]);
    }
    return this.projectStatusService
      .getProjectHistory(projectId)
      .pipe(map((projectHistory: ProjectStatus[]) => this.buildSteps(projectHistory)));
  }

  private buildSteps(statuses: ProjectStatus[]): Step[] {
    const steps: Step[] = [];
    if (!statuses?.length) {
      return steps;
    }

    return statuses.map(status => this.resolveStep(status)).filter(Boolean) as Step[];
  }

  private resolveStep(status: ProjectStatus): Step | undefined {
    // Find the step corresponding to the status's stage
    const step: Step | undefined = this.getStep(status.stage, status.status);
    if (!step) {
      return;
    }
    step.setActive(status.active);
    return step;
  }

  private getStep(stage: ProjectStage, status: StageStatus | undefined | null): Step | undefined {
    const sourceStep: Step | undefined = status
      ? ProjectStepDefinitions.get(stage)?.getOverrideByStatus(status)
      : ProjectStepDefinitions.get(stage);
    if (!sourceStep) {
      return;
    }
    const resolvedStatus: StepStatus | undefined = status ? StepStatus[status] : undefined;
    return new Step(
      sourceStep.name,
      sourceStep.label,
      sourceStep.icon,
      sourceStep.overrides,
      resolvedStatus
    );
  }
}
