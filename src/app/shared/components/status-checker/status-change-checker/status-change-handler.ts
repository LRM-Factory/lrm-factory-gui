import { StatusChecker } from '../status-checker';
import { IStatus } from '../status.interface';

/**
 * Default handler for managing a status change
 */
export class StatusChangeHandler {
  statusChangeResult?: StatusChecker | null;

  constructor(public requestedStatus?: IStatus) {}

  updateStatusChangeResult(statusChangeResult?: StatusChecker | null): void {
    this.statusChangeResult = statusChangeResult;
  }

  canChangeStatus(): boolean {
    return !!this.statusChangeResult?.allowed;
  }
}
