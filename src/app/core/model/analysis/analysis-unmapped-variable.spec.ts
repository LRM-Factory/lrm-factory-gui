import { AnalysisUnmappedValue } from './analysis-unmapped-value';
import { AnalysisUnmappedVariable } from './analysis-unmapped-variable';

describe('Test AnalysisUnmappedVariable', () => {
  it('"should create an instance of AnalysisUnmappedVariable with optional values', () => {
    const instance = new AnalysisUnmappedVariable('codeUnmapped1', 'nameUnmapped1');
    expect(instance).toBeTruthy();
    expect(instance.code).toEqual('codeUnmapped1');
    expect(instance.name).toEqual('nameUnmapped1');
    expect(instance.count).toEqual(0);
    expect(instance.examples).toEqual([]);
  });

  it('"should create an instance of AnalysisUnmappedVariable', () => {
    const exemples = [new AnalysisUnmappedValue('codeValue1', 'value1')];
    const instance = new AnalysisUnmappedVariable('codeUnmapped1', 'nameUnmapped1', 3, exemples);
    expect(instance).toBeTruthy();
    expect(instance.code).toEqual('codeUnmapped1');
    expect(instance.name).toEqual('nameUnmapped1');
    expect(instance.count).toEqual(3);
    expect(instance.examples).toEqual(exemples);
  });
});
