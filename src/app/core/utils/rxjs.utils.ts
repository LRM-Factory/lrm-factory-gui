import { Subscription } from 'rxjs';

/**
 * Safely unsubscribes from a subscription or an array of subscriptions
 */
export const unsubscribe = (subs?: Subscription | Subscription[] | null): void => {
  if (!subs) {
    return;
  }
  (Array.isArray(subs) ? subs : [subs]).forEach((sub: Subscription) => {
    if (!sub?.closed) {
      sub.unsubscribe();
    }
  });
};
