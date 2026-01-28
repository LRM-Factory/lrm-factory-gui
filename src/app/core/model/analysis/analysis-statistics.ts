import { Statistics } from './statistics';
import { AnalysisCategory } from './analysis-category';

export class AnalysisStatistics {
  static buildFromStatistics(statistics?: Statistics[]): AnalysisStatistics {
    const analysisStatistics = new AnalysisStatistics([], [], []);

    (statistics || []).forEach((stats: Statistics) => {
      switch (stats.type) {
        case AnalysisCategory.METADATA_STATISTICS:
          analysisStatistics.metadataStatistics.push(stats);
          break;
        case AnalysisCategory.PATTERN_STATISTICS:
          analysisStatistics.patternStatistics.push(stats);
          break;
        case AnalysisCategory.REQUIREMENT_STATISTICS:
          analysisStatistics.requirementStatistics.push(stats);
      }
    });
    return analysisStatistics;
  }
  constructor(
    public metadataStatistics: Statistics[],
    public patternStatistics: Statistics[],
    public requirementStatistics: Statistics[]
  ) {}
}
