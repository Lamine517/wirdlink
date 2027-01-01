import { DestroyRef, effect, inject } from '@angular/core';

/**
 * Keeps the screen on while counting, where the browser allows it. Call while injecting.
 * `counting` is a signal read: someone using their own tasbih saves the battery.
 */
export function keepScreenAwake(counting: () => boolean = () => true): void {
  let lock: WakeLockSentinel | undefined;
  let active = true;
  const request = () => {
    if (
      !active ||
      !counting() ||
      document.visibilityState !== 'visible' ||
      !('wakeLock' in navigator)
    )
      return;
    navigator.wakeLock
      .request('screen')
      .then((granted) => {
        if (active && counting()) lock = granted;
        else void granted.release().catch(() => undefined);
      })
      .catch(() => undefined);
  };
  effect(() => {
    if (counting()) request();
    else void lock?.release().catch(() => undefined);
  });
  // The browser drops the lock whenever the page is hidden.
  document.addEventListener('visibilitychange', request);
  inject(DestroyRef).onDestroy(() => {
    active = false;
    document.removeEventListener('visibilitychange', request);
    void lock?.release().catch(() => undefined);
  });
}
