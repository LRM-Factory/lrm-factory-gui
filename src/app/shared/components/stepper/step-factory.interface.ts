import { Step } from './step';
import { InjectionToken } from '@angular/core';
import { Observable } from 'rxjs';

export interface IStepFactory<T = unknown> {
  getSteps(source?: T): Observable<Step[]>;
}
export const StepFactory: InjectionToken<IStepFactory> = new InjectionToken<IStepFactory>(
  'StepFactory'
);
