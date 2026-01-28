import { SyrtisImportReport } from './syrtis-import-report';
import { SyrtisImportStatus } from './syrtis-import-status';

describe('SyrtisImportReport Test', () => {
  it('Should create', () => {
    const report = new SyrtisImportReport(
      'importId',
      SyrtisImportStatus.DELETED,
      'TestCreate',
      2,
      1
    );

    expect(report.identifier).toEqual('importId');
    expect(report.status).toEqual(SyrtisImportStatus.DELETED);
    expect(report.message).toEqual('TestCreate');
    expect(report.nbWorker).toEqual(2);
    expect(report.nbConcept).toEqual(1);
  });
});
