import { AnalysisUnmappedValue } from './analysis-unmapped-value';

export class AnalysisUnknownVariable {
  constructor(
    public code: string,
    public count = 0,
    public examples: AnalysisUnmappedValue[] = []
  ) {}
}
