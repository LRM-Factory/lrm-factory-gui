import { AnalysisUnmappedValue } from './analysis-unmapped-value';
import { AnalysisUnknownVariable } from './analysis-unknown-variable';

export class AnalysisUnmappedVariable extends AnalysisUnknownVariable {
  constructor(
    code: string,
    public name: string,
    count = 0,
    examples: AnalysisUnmappedValue[] = []
  ) {
    super(code, count, examples);
  }
}
