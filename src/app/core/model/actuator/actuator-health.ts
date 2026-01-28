import { LrmAppStatus } from './lrm-app-status';

export class ActuatorHealth {
  constructor(public status?: LrmAppStatus) {}
}
