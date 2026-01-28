import { JobStatus } from './job-status';

export class Job {
  constructor(
    public identifier?: string,
    public projectId?: string,
    public type?: string,
    public startedDate?: string,
    public endedDate?: string,
    public status?: JobStatus,
    public message?: string,
    public reason?: string
  ) {}
}
