import { Statistics } from './statistics';
import { AnalysisCategory } from './analysis-category';

describe('AnalysisStatistics', () => {
  let analysisStatistics: Statistics;

  beforeEach(() => {
    analysisStatistics = new Statistics(
      'id123',
      'com3tId123',
      AnalysisCategory.METADATA_STATISTICS,
      'Title',
      'Name',
      'Value',
      'Level',
      'Description'
    );
  });

  it('should create an instance', () => {
    expect(analysisStatistics).toBeTruthy();
  });

  it('should have getters and setters for each attribute', () => {
    // Test identifier
    expect(analysisStatistics.identifier).toEqual('id123');
    analysisStatistics.identifier = 'newId';
    expect(analysisStatistics.identifier).toEqual('newId');

    // Test com3tIdentifier
    expect(analysisStatistics.com3tIdentifier).toEqual('com3tId123');
    analysisStatistics.com3tIdentifier = 'newCom3tId';
    expect(analysisStatistics.com3tIdentifier).toEqual('newCom3tId');

    // Test type
    expect(analysisStatistics.type).toEqual(AnalysisCategory.METADATA_STATISTICS);
    analysisStatistics.type = AnalysisCategory.REQUIREMENT_STATISTICS;
    expect(analysisStatistics.type).toEqual(AnalysisCategory.REQUIREMENT_STATISTICS);

    // Test title
    expect(analysisStatistics.title).toEqual('Title');
    analysisStatistics.title = 'New Title';
    expect(analysisStatistics.title).toEqual('New Title');

    // Test name
    expect(analysisStatistics.name).toEqual('Name');
    analysisStatistics.name = 'New Name';
    expect(analysisStatistics.name).toEqual('New Name');

    // Test value
    expect(analysisStatistics.value).toEqual('Value');
    analysisStatistics.value = 'New Value';
    expect(analysisStatistics.value).toEqual('New Value');

    // Test level
    expect(analysisStatistics.level).toEqual('Level');
    analysisStatistics.level = 'New Level';
    expect(analysisStatistics.level).toEqual('New Level');

    // Test description
    expect(analysisStatistics.description).toEqual('Description');
    analysisStatistics.description = 'New Description';
    expect(analysisStatistics.description).toEqual('New Description');
  });
});
