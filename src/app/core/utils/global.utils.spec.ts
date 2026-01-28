import { GlobalUtils } from './global.utils';

describe('GlobalUtils', () => {
  describe('booleanToString', () => {
    it('should return "true" when value is true', () => {
      expect(GlobalUtils.booleanToString(true)).toEqual('true');
    });

    it('should return "false" when value is false or undefined', () => {
      expect(GlobalUtils.booleanToString(false)).toEqual('false');
      expect(GlobalUtils.booleanToString()).toEqual('false');
      expect(GlobalUtils.booleanToString(undefined)).toEqual('false');
    });
  });

  describe('noop', () => {
    it('should not throw an error when called', () => {
      expect(() => GlobalUtils.noop()).not.toThrow();
    });
  });
});
