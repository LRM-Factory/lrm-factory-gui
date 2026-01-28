import { LrmGitInfo } from './lrm-git-info';

describe('Test LrmGitInfo', () => {
  it('Should get and set', () => {
    const info: LrmGitInfo = {
      branch: 'main',
      commit: {
        id: 'ID',
        time: 'timed'
      }
    };
    expect(info.branch).toBe('main');
    expect(info.commit?.id).toBe('ID');
  });
});
