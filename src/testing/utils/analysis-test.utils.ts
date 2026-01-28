import { Statistics } from '../../app/core/model/analysis/statistics';
import { AnalysisCategory } from '../../app/core/model/analysis/analysis-category';
import { AnalysisStatistics } from '../../app/core/model/analysis/analysis-statistics';
const CATEGORIES = Object.values(AnalysisCategory) as AnalysisCategory[];

const ALL_CHARACTERS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789';
function generateString(prefix: string, length: number): string {
  let result = prefix;
  for (let i = 0; i < length - prefix.length; i++) {
    result += ALL_CHARACTERS.charAt(Math.floor(Math.random() * ALL_CHARACTERS.length));
  }
  return result;
}
const generateRandomCount = (min: number, max: number): number => {
  return Math.floor(Math.random() * (max - min + 1)) + min;
};
const getRandomCategory = (): AnalysisCategory =>
  CATEGORIES[Math.floor(Math.random() * CATEGORIES.length)];
function generateRandomStatistics(identifierPrefix = ''): Statistics {
  const identifier = generateString(identifierPrefix, 8);
  const separator = '___';

  return new Statistics(
    identifier,
    `${identifier}${separator}${generateString('', 8)}`, // com3tIdentifier
    getRandomCategory(), // type
    `${identifier}${separator}${generateString('', 8)}`, // title
    `${identifier}${separator}${generateString('', 8)}`, // name
    `${identifier}${separator}${generateString('', 8)}`, // value
    `${identifier}${separator}${generateString('', 8)}`, // level
    `${identifier}${separator}${generateString('', 16)}` // description
  );
}

export function generateRandomStatisticsArray(count: number, idPrefix = ''): Statistics[] {
  const statisticsArray: Statistics[] = [];
  for (let i = 0; i < count; i++) {
    statisticsArray.push(generateRandomStatistics(idPrefix));
  }
  return statisticsArray;
}
export function generateRandomAnalysisStatistics(
  minCount: number,
  maxCount: number
): AnalysisStatistics {
  const metadataCount = generateRandomCount(minCount, maxCount);
  const patternCount = generateRandomCount(minCount, maxCount);
  const requirementCount = generateRandomCount(minCount, maxCount);
  const metadataStatistics = generateRandomStatisticsArray(metadataCount, 'Metadata');
  const patternStatistics = generateRandomStatisticsArray(patternCount, 'Pattern');
  const requirementStatistics = generateRandomStatisticsArray(requirementCount, 'Requirement');

  return new AnalysisStatistics(metadataStatistics, patternStatistics, requirementStatistics);
}
