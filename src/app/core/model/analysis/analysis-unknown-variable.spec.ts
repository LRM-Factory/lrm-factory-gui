import { AnalysisUnknownVariable } from './analysis-unknown-variable';
import { AnalysisUnmappedValue } from './analysis-unmapped-value';

describe('Test AnalysisUnknownVariable', () => {
  it('"should create an instance of AnalysisUnknownVariable with optional values', () => {
    const instance = new AnalysisUnknownVariable('codeUnknown1');
    expect(instance).toBeTruthy();
    expect(instance.code).toEqual('codeUnknown1');
    expect(instance.count).toEqual(0);
    expect(instance.examples).toEqual([]);
  });

  it('"should create an instance of AnalysisUnknownVariable', () => {
    const exemples = [new AnalysisUnmappedValue('codeValue1', 'value1')];
    const instance = new AnalysisUnknownVariable('codeUnknown1', 3, exemples);
    expect(instance).toBeTruthy();
    expect(instance.code).toEqual('codeUnknown1');
    expect(instance.count).toEqual(3);
    expect(instance.examples).toEqual(exemples);
  });
});
