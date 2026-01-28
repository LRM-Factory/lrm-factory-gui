import { IStatus } from './status.interface';

export interface StatusChecker {
  allowed: boolean;
  description?: string;
  initialStatus: IStatus;
  requestedStatus: IStatus;
}
