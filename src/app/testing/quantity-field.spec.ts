import { RouterTestingHarness } from '@angular/router/testing';

/** Opens « Autre nombre » when it is closed, then returns its field. */
export function quantityField(harness: RouterTestingHarness): HTMLInputElement {
  harness.detectChanges();
  const root = harness.routeNativeElement!;
  if (!root.querySelector('#quantity')) {
    root.querySelector<HTMLButtonElement>('app-quantity-picker button[value="other"]')!.click();
    harness.detectChanges();
  }
  return root.querySelector<HTMLInputElement>('#quantity')!;
}

export function chosenQuantity(harness: RouterTestingHarness): string | undefined {
  harness.detectChanges();
  return harness
    .routeNativeElement!.querySelector('app-quantity-picker [aria-pressed="true"]')
    ?.textContent?.trim();
}
