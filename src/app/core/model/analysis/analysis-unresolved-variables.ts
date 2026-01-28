import { AnalysisUnmappedVariable } from './analysis-unmapped-variable';
import { AnalysisUnknownVariable } from './analysis-unknown-variable';

export class AnalysisUnresolvedVariables {
  constructor(
    public unmapped: AnalysisUnmappedVariable[] = [],
    public unknown: AnalysisUnknownVariable[] = []
  ) {}
}
