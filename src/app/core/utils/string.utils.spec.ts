import { getCleanStringValue } from './string.utils';

describe('String util test', () => {
  describe('test getCleanStringValue', () => {
    it('Should return the trimmed value', () => {
      expect(getCleanStringValue('abc')).toEqual('abc');
      expect(getCleanStringValue('   abc')).toEqual('abc');
      expect(getCleanStringValue('abc  ')).toEqual('abc');
      expect(getCleanStringValue('anull  ')).toEqual('anull');
    });
    it('should return undefined if empty values', () => {
      expect(getCleanStringValue('')).toBeUndefined();
      expect(getCleanStringValue(undefined)).toBeUndefined();
      expect(getCleanStringValue(null)).toBeUndefined();
      expect(getCleanStringValue('   ')).toBeUndefined();
    });
    it('should return undefined if string null or undefined', () => {
      expect(getCleanStringValue('null')).toBeUndefined();
      expect(getCleanStringValue('  null   ')).toBeUndefined();
      expect(getCleanStringValue('undefined')).toBeUndefined();
      expect(getCleanStringValue('   undefined')).toBeUndefined();
    });
  });
});
