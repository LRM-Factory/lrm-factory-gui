import { SyrtisImportStatus } from './syrtis-import-status';

export class SyrtisImportReport {
  constructor(
    public identifier: string,
    public status: SyrtisImportStatus,
    public message: string,
    public nbWorker: number,
    public nbConcept: number
  ) {}
}
