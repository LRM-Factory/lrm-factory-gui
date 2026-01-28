import { LrmCommitInfo } from './lrm-commit-info';

describe('Test LrmCommitInfo', () => {
  it('Should get and set', () => {
    const info: LrmCommitInfo = {
      id: 'ID',
      time: 'timed'
    };
    expect(info.id).toBe('ID');
    expect(info.time).toBe('timed');
  });
});
