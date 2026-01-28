import { StatusChangeHandler } from './status-change-handler';
import { StatusChecker } from '../status-checker';

describe('Test StatusChangeHandler', () => {
  let instance: StatusChangeHandler;

  beforeEach(
    () => (instance = new StatusChangeHandler({ status: 'FIRST_STATUS', stage: 'FIRST_STAGE' }))
  );

  it('should instantiate', () => {
    expect(instance?.requestedStatus).toEqual({ status: 'FIRST_STATUS', stage: 'FIRST_STAGE' });
    expect(instance?.statusChangeResult).toBeUndefined();
  });
  it('should update change result', () => {
    expect(instance?.statusChangeResult).toBeUndefined();
    const response: StatusChecker = {
      allowed: true,
      initialStatus: { status: 'STATUS_1', stage: 'STAGE_1' },
      requestedStatus: { status: 'STATUS_2', stage: 'STAGE_2' }
    };
    instance.updateStatusChangeResult(response);
    expect(instance.statusChangeResult).toBe(response);
  });
  it('should return true if the change can be made', () => {
    instance.updateStatusChangeResult({
      allowed: true,
      initialStatus: { status: 'STATUS_1', stage: 'STAGE_1' },
      requestedStatus: { status: 'STATUS_2', stage: 'STAGE_2' }
    });
    expect(instance.canChangeStatus()).toBe(true);
  });
  it('should return false if the change can NOT be made', () => {
    instance.updateStatusChangeResult({
      allowed: false,
      initialStatus: { status: 'STATUS_1', stage: 'STAGE_1' },
      requestedStatus: { status: 'STATUS_2', stage: 'STAGE_2' }
    });
    expect(instance.canChangeStatus()).toBe(false);
  });
});
