import { ProjectStage } from './project-stage';
import { StageStatus } from './stage-status';
import { IStatus } from '../../../shared/components/status-checker/status.interface';

export class ProjectStatus implements IStatus {
  identifier: string | undefined;
  active = false;
  projectId: string | undefined;

  static compare(status?: IStatus, otherStatus?: IStatus): boolean {
    return (
      !!otherStatus && status?.stage === otherStatus.stage && status?.status === otherStatus.status
    );
  }

  constructor(
    public stage: ProjectStage = ProjectStage.CREATED,
    public status?: StageStatus | null
  ) {}
}
