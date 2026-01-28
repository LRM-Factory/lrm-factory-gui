import { ActuatorInfo } from './actuator-info';

describe('Test ActuatorInfo', () => {
  it('Should get and set', () => {
    const info: ActuatorInfo = {
      git: {
        branch: 'main',
        commit: {
          id: 'ID',
          time: 'timed'
        }
      },
      build: {
        name: 'name',
        artifact: 'artefact',
        group: 'group',
        time: 'timed',
        version: 'version'
      }
    };
    expect(info.git?.branch).toBe('main');
    expect(info.build?.name).toBe('name');
  });
});
