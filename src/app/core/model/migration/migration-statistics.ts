export class MigrationStatistics {
  constructor(
    public title: string,
    public type: string,
    public value: string,
    public description: string,
    public batchNumber: number
  ) {}
}
