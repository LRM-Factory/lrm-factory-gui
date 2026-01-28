import { Observable } from 'rxjs';
import { StatusChecker } from './status-checker';
import { InjectionToken } from '@angular/core';
import { IStatus } from './status.interface';

export interface IStatusCheckerService<T = IStatus> {
  canRun(identifier: string, status: T): Observable<StatusChecker>;
}

export const StatusCheckerService = new InjectionToken('StatusCheckerService');
