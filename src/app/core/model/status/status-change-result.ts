import { StatusChecker } from '../../../shared/components/status-checker/status-checker';
import { ProjectStatus } from './project-status';

export class StatusChangeResult implements StatusChecker {
  constructor(
    public allowed: boolean,
    public initialStatus: ProjectStatus,
    public requestedStatus: ProjectStatus,
    public description?: string
  ) {}
}
