import { LrmBuildInfo } from './lrm-build-info';

describe('Test LrmBuildInfo', () => {
  it('Should get and set', () => {
    const info: LrmBuildInfo = {
      name: 'name',
      artifact: 'artefact',
      group: 'group',
      time: 'timed',
      version: 'version'
    };
    expect(info.name).toBe('name');
    expect(info.artifact).toBe('artefact');
    expect(info.group).toBe('group');
    expect(info.time).toBe('timed');
    expect(info.version).toBe('version');
  });
});
