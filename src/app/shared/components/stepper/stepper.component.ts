import { Component, Inject, Input, OnInit, Optional } from '@angular/core';
import { Step } from './step';
import { CommonModule } from '@angular/common';
import { FontAwesomeModule } from '@fortawesome/angular-fontawesome';
import { IStepFactory, StepFactory } from './step-factory.interface';
import { tap } from 'rxjs/operators';
import { StepStatus } from './step-status';

@Component({
  selector: 'lrm-stepper',
  imports: [CommonModule, FontAwesomeModule],
  templateUrl: './stepper.component.html',
  styleUrls: ['./stepper.component.scss'],
  standalone: true
})
export class StepperComponent implements OnInit {
  @Input() source?: unknown;
  @Input() steps: Step[] = [];
  @Input() mini = false;

  constructor(@Optional() @Inject(StepFactory) private readonly factory: IStepFactory) {}

  ngOnInit(): void {
    if (this.factory) {
      this.factory
        .getSteps(this.source)
        .pipe(tap((steps: Step[]) => (this.steps = steps)))
        .subscribe();
    }
  }

  isActive(step: Step): boolean {
    return step.getStatus() === StepStatus.IN_PROGRESS || step.isActive();
  }

  isInProgress(step: Step): boolean {
    return step.getStatus() === StepStatus.IN_PROGRESS;
  }

  isDone(step: Step): boolean {
    return step.getStatus() === StepStatus.DONE;
  }

  isError(step: Step): boolean {
    return step.getStatus() === StepStatus.ERROR;
  }
}
