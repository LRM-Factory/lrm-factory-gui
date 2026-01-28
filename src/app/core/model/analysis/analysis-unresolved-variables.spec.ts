import { AnalysisUnknownVariable } from './analysis-unknown-variable';
import { AnalysisUnresolvedVariables } from './analysis-unresolved-variables';
import { AnalysisUnmappedVariable } from './analysis-unmapped-variable';

describe('Test AnalysisUnresolvedVariables', () => {
  it('"should create an instance of AnalysisUnknownVariable with optional values', () => {
    const instance = new AnalysisUnresolvedVariables();
    expect(instance).toBeTruthy();
    expect(instance.unmapped).toEqual([]);
    expect(instance.unknown).toEqual([]);
  });

  it('"should create an instance of AnalysisUnknownVariable', () => {
    const unmapped = [new AnalysisUnmappedVariable('codeUnmapped1', 'nameUnmapped1')];
    const unknowns = [new AnalysisUnknownVariable('codeUnmapped1')];
    const instance = new AnalysisUnresolvedVariables(unmapped, unknowns);
    expect(instance).toBeTruthy();
    expect(instance.unmapped).toEqual(unmapped);
    expect(instance.unknown).toEqual(unknowns);
  });
});
