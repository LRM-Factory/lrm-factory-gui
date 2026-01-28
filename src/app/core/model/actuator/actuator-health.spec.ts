import { ActuatorHealth } from './actuator-health';
import { LrmAppStatus } from './lrm-app-status';

describe('Test LrmHealth', () => {
  it('should create', () => {
    const newLrmHealth = new ActuatorHealth(LrmAppStatus.DOWN);

    expect(newLrmHealth.status).toEqual(LrmAppStatus.DOWN);
  });
});
