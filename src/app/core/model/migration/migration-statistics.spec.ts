import { MigrationStatistics } from './migration-statistics';

describe('MigrationStatistics', () => {
  let migrationStatistics: MigrationStatistics;

  beforeEach(() => {
    migrationStatistics = new MigrationStatistics('title', 'type', 'value', 'description', 1);
  });

  it('should create an instance with all properties defined', () => {
    expect(migrationStatistics).toBeTruthy();
    expect(migrationStatistics.title).toBeDefined();
    expect(migrationStatistics.type).toBeDefined();
    expect(migrationStatistics.value).toBeDefined();
    expect(migrationStatistics.description).toBeDefined();
    expect(migrationStatistics.batchNumber).toBeDefined();
  });
});
