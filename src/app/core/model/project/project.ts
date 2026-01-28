import { IAudited } from '../audit/audited.interface';
import { ProjectStatus } from '../status/project-status';

export class Project {
  constructor(
    public identifier = '',
    public name = '',
    public status = new ProjectStatus(),
    public url?: string,
    public audit?: IAudited,
    public syrtisImportIdentifier?: string
  ) {}
}
