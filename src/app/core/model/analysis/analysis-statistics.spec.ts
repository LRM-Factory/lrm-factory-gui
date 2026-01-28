import { AnalysisStatistics } from './analysis-statistics';
import { generateRandomStatisticsArray } from '../../../../testing/utils/analysis-test.utils';
import { AnalysisCategory } from './analysis-category';
import { Statistics } from './statistics';

describe('AnalysisStatistics', () => {
  let analysisStatistics: AnalysisStatistics;

  beforeEach(() => {
    analysisStatistics = new AnalysisStatistics([], [], []);
  });

  it('should create an instance with getters and setters for statistics arrays', () => {
    const metadataStatistics = generateRandomStatisticsArray(2, 'Metadata');
    const patternStatistics = generateRandomStatisticsArray(2, 'Pattern');
    const requirementStatistics = generateRandomStatisticsArray(2, 'Requirement');

    analysisStatistics.metadataStatistics = metadataStatistics;
    analysisStatistics.patternStatistics = patternStatistics;
    analysisStatistics.requirementStatistics = requirementStatistics;

    expect(analysisStatistics).toBeTruthy();
    expect(analysisStatistics.metadataStatistics).toEqual(metadataStatistics);
    expect(analysisStatistics.patternStatistics).toEqual(patternStatistics);
    expect(analysisStatistics.requirementStatistics).toEqual(requirementStatistics);
  });

  describe('buildFromStatistics', () => {
    it('should build AnalysisStatistics from Statistics array', () => {
      const statistics: Statistics[] = [
        {
          identifier: '1',
          com3tIdentifier: 'com3t1',
          type: AnalysisCategory.METADATA_STATISTICS,
          title: 'Metadata Title',
          name: 'Metadata Name',
          value: 'Metadata Value',
          level: 'Metadata Level',
          description: 'Metadata Description'
        },
        {
          identifier: '2',
          com3tIdentifier: 'com3t2',
          type: AnalysisCategory.PATTERN_STATISTICS,
          title: 'Pattern Title',
          name: 'Pattern Name',
          value: 'Pattern Value',
          level: 'Pattern Level',
          description: 'Pattern Description'
        },
        {
          identifier: '3',
          com3tIdentifier: 'com3t3',
          type: AnalysisCategory.REQUIREMENT_STATISTICS,
          title: 'Requirement Title',
          name: 'Requirement Name',
          value: 'Requirement Value',
          level: 'Requirement Level',
          description: 'Requirement Description'
        },
        {
          identifier: '4',
          com3tIdentifier: 'com3t4',
          type: AnalysisCategory.METADATA_STATISTICS,
          title: 'Another Metadata Title',
          name: 'Another Metadata Name',
          value: 'Another Metadata Value',
          level: 'Another Metadata Level',
          description: 'Another Metadata Description'
        },
        {
          identifier: '5',
          com3tIdentifier: 'com3t5',
          type: AnalysisCategory.PATTERN_STATISTICS,
          title: 'Another Pattern Title',
          name: 'Another Pattern Name',
          value: 'Another Pattern Value',
          level: 'Another Pattern Level',
          description: 'Another Pattern Description'
        }
      ];

      const result = AnalysisStatistics.buildFromStatistics(statistics);

      expect(result).toBeDefined();
      expect(result.metadataStatistics).toHaveSize(2);
      expect(result.patternStatistics).toHaveSize(2);
      expect(result.requirementStatistics).toHaveSize(1);

      expect(result.metadataStatistics.every(s => s.type === AnalysisCategory.METADATA_STATISTICS));
      expect(result.patternStatistics.every(s => s.type === AnalysisCategory.PATTERN_STATISTICS));
      expect(
        result.requirementStatistics.every(s => s.type === AnalysisCategory.REQUIREMENT_STATISTICS)
      );

      const metadataStat = result.metadataStatistics[0];
      expect(metadataStat.identifier).toBe('1');
      expect(metadataStat.title).toBe('Metadata Title');
    });

    it('should handle other AnalysisCategory values', () => {
      const invalidStats: Statistics[] = [
        {
          identifier: '4',
          com3tIdentifier: 'com3t4',
          type: 'INVALID_CATEGORY' as AnalysisCategory, // Using an invalid category
          title: 'Invalid Title',
          name: 'Invalid Name',
          value: 'Invalid Value',
          level: 'Invalid Level',
          description: 'Invalid Description'
        }
      ];

      const result = AnalysisStatistics.buildFromStatistics(invalidStats);

      expect(result).toBeDefined();
      expect(result.metadataStatistics.length).toBe(0);
      expect(result.patternStatistics.length).toBe(0);
      expect(result.requirementStatistics.length).toBe(0);
    });

    it('should handle empty statistics array', () => {
      const result = AnalysisStatistics.buildFromStatistics([]);

      expect(result).toBeDefined();
      expect(result.metadataStatistics.length).toBe(0);
      expect(result.patternStatistics.length).toBe(0);
      expect(result.requirementStatistics.length).toBe(0);
    });

    it('should handle undefined statistics array', () => {
      const result = AnalysisStatistics.buildFromStatistics(undefined);

      expect(result).toBeDefined();
      expect(result.metadataStatistics.length).toBe(0);
      expect(result.patternStatistics.length).toBe(0);
      expect(result.requirementStatistics.length).toBe(0);
    });
  });
});
