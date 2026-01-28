import { of, Subscription } from 'rxjs';
import { unsubscribe } from './rxjs.utils';

describe('Test unsubscribe function', () => {
  let subscription1: Subscription;
  let subscription2: Subscription;

  beforeEach(() => {
    subscription1 = new Subscription();
    subscription2 = new Subscription();
  });

  it('should unsubscribe to all', () => {
    expect(subscription1.closed).toBeFalsy();
    expect(subscription2.closed).toBeFalsy();

    unsubscribe([subscription1, subscription2]);

    expect(subscription1.closed).toBeTruthy();
    expect(subscription2.closed).toBeTruthy();
  });

  it('should unsubscribe to a single subscription', () => {
    expect(subscription1.closed).toBeFalsy();

    unsubscribe(subscription1);

    expect(subscription1.closed).toBeTruthy();
  });
  it('should not unsubscribe closed subscriptions', () => {
    const closedSub = of(undefined).subscribe();
    expect(closedSub.closed).toBeTruthy();
    spyOn(closedSub, 'unsubscribe');

    unsubscribe(closedSub);

    expect(closedSub.unsubscribe).not.toHaveBeenCalled();
  });

  it('should not crash', () => {
    let counter = 0;
    try {
      unsubscribe();
      unsubscribe(undefined);
      unsubscribe(null);
      unsubscribe([]);
      counter++;
    } catch {
      counter++;
      fail();
    } finally {
      expect(counter).toEqual(1);
    }
  });
});
