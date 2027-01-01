import { WIRD_TEST_PROVIDER } from '../../../../testing/wird-fixtures.spec';
import { TestBed } from '@angular/core/testing';
import { RouterTestingHarness } from '@angular/router/testing';
import { appConfig } from '../../../../app.config';
import { WirdStore } from '../../../../core/wird-store';

describe('Guided participation form', () => {
  beforeEach(() => TestBed.configureTestingModule({ providers: [WIRD_TEST_PROVIDER] }));
  let harness: RouterTestingHarness;

  beforeEach(async () => {
    localStorage.removeItem('wirdlink.parts.v1');
    TestBed.configureTestingModule({ providers: appConfig.providers });
    harness = await RouterTestingHarness.create('/wird/salat-nabi');
  });

  afterEach(() => localStorage.removeItem('wirdlink.parts.v1'));

  function enterQuantity(value: string): void {
    const input = harness.routeNativeElement!.querySelector<HTMLInputElement>('#quantity')!;
    input.value = value;
    input.dispatchEvent(new Event('input'));
    harness.detectChanges();
  }

  function submitButton(): HTMLButtonElement | null {
    return harness.routeNativeElement!.querySelector<HTMLButtonElement>('button[type="submit"]');
  }

  it('starts ready with the smallest suggestion and guides an emptied field', () => {
    harness.detectChanges();
    const input = harness.routeNativeElement!.querySelector<HTMLInputElement>('#quantity')!;
    expect(input.value).toBe('50');
    expect(submitButton()?.disabled).toBeFalse();
    expect(harness.routeNativeElement!.querySelector('#quantity-error')).toBeNull();
    enterQuantity('');
    expect(input.value).toBe('');
    expect(input.placeholder).toBe('Ex. 10');
    expect(submitButton()?.disabled).toBeTrue();
    expect(harness.routeNativeElement!.textContent).toContain('Choisissez un nombre');
  });

  it('starts with the quantity taken last time when it is still available', async () => {
    const part = { wirdId: 'salat-nabi', name: '', finished: true };
    TestBed.inject(WirdStore).parts.set([
      { ...part, id: 'old', quantity: 20, createdAt: '2026-01-01T10:00:00Z' },
      { ...part, id: 'last', quantity: 70, createdAt: '2026-01-02T10:00:00Z' },
    ]);
    await harness.navigateByUrl('/');
    await harness.navigateByUrl('/wird/salat-nabi');
    harness.detectChanges();
    expect(harness.routeNativeElement!.querySelector<HTMLInputElement>('#quantity')!.value).toBe(
      '70',
    );
  });

  it('enables the action only for valid quantities', () => {
    enterQuantity('10');
    expect(submitButton()?.disabled).toBeFalse();
    enterQuantity('401');
    expect(submitButton()?.disabled).toBeTrue();
    expect(harness.routeNativeElement!.querySelector('#quantity-error')?.textContent).toContain(
      'Il ne reste que 400',
    );
    enterQuantity('1.5');
    expect(submitButton()?.disabled).toBeTrue();
    enterQuantity('400');
    expect(submitButton()?.disabled).toBeFalse();
  });

  it('keeps the name optional and stores blank names as anonymous', async () => {
    enterQuantity('10');
    const name = harness.routeNativeElement!.querySelector<HTMLInputElement>('#name')!;
    expect(name.placeholder).toBe('Ex. Awa');
    expect(submitButton()?.disabled).toBeFalse();
    name.value = '   ';
    name.dispatchEvent(new Event('input'));
    harness.detectChanges();
    expect(submitButton()?.disabled).toBeFalse();
    submitButton()!.click();
    await harness.fixture.whenStable();
    expect(TestBed.inject(WirdStore).parts()[0].name).toBe('');
  });

  it('rejects implicit keyboard submission until valid and then reserves once', async () => {
    const form = harness.routeNativeElement!.querySelector('form')!;
    enterQuantity('');
    form.dispatchEvent(new Event('submit', { bubbles: true, cancelable: true }));
    harness.detectChanges();
    expect(TestBed.inject(WirdStore).parts()).toEqual([]);
    enterQuantity('10');
    submitButton()!.click();
    await harness.fixture.whenStable();
    harness.detectChanges();
    expect(TestBed.inject(WirdStore).parts().length).toBe(1);
    expect(harness.routeNativeElement!.querySelector('.counter')?.textContent).toContain('sur 10');
  });
  it('keeps collective completion distinct from the chosen quantity', () => {
    const ring = harness.routeNativeElement!.querySelector<HTMLElement>('[role="progressbar"]')!;
    expect(ring.getAttribute('aria-label')).toContain('Salat ala Nabi');
    expect(ring.getAttribute('aria-valuenow')).toBe('600');
    expect(ring.getAttribute('aria-valuemax')).toBe('1000');
    enterQuantity('10');
    expect(ring.getAttribute('aria-valuenow')).toBe('600');
    expect(
      harness.routeNativeElement!.querySelector('.participation-summary__stats')?.textContent,
    ).toContain('400');
    expect(submitButton()?.disabled).toBeFalse();
  });
  it('selects a suggested share in one tap and adapts after another reservation', () => {
    const store = TestBed.inject(WirdStore);
    const suggestions = () =>
      [
        ...harness.routeNativeElement!.querySelectorAll<HTMLButtonElement>(
          'app-quantity-picker .choice-list button',
        ),
      ].filter((button) => button.value !== 'all');
    expect(suggestions().map((button) => button.textContent?.trim())).toEqual(['50', '100', '200']);
    suggestions()[1].click();
    harness.detectChanges();
    expect(harness.routeNativeElement!.querySelector<HTMLInputElement>('#quantity')!.value).toBe(
      '100',
    );
    suggestions()[1].click();
    harness.detectChanges();
    expect(harness.routeNativeElement!.querySelector<HTMLInputElement>('#quantity')!.value).toBe(
      '100',
    );
    store.reserve('salat-nabi', 363, '');
    harness.detectChanges();
    expect(suggestions().map((button) => button.textContent?.trim())).toEqual(['5', '10', '20']);
    expect(submitButton()?.disabled).toBeTrue();
    suggestions()[1].click();
    harness.detectChanges();
    expect(submitButton()?.disabled).toBeFalse();
  });
});

describe('Repeated participation submissions', () => {
  beforeEach(() => TestBed.configureTestingModule({ providers: [WIRD_TEST_PROVIDER] }));
  beforeEach(() => {
    localStorage.removeItem('wirdlink.parts.v1');
    TestBed.configureTestingModule({ providers: appConfig.providers });
  });
  afterEach(() => localStorage.removeItem('wirdlink.parts.v1'));
  it('creates only one reservation when a form is submitted twice before navigation completes', async () => {
    const harness = await RouterTestingHarness.create('/wird/salat-nabi');
    const quantity = harness.routeNativeElement!.querySelector<HTMLInputElement>('#quantity')!;
    quantity.value = '10';
    quantity.dispatchEvent(new Event('input'));
    harness.detectChanges();
    const form = harness.routeNativeElement!.querySelector('form')!;
    for (let attempt = 0; attempt < 2; attempt++)
      form.dispatchEvent(new Event('submit', { bubbles: true, cancelable: true }));
    await harness.fixture.whenStable();
    expect(TestBed.inject(WirdStore).parts().length).toBe(1);
    expect(TestBed.inject(WirdStore).available('salat-nabi')).toBe(390);
  });
});

describe('Stable wird header', () => {
  beforeEach(() => TestBed.configureTestingModule({ providers: [WIRD_TEST_PROVIDER] }));
  beforeEach(() => {
    localStorage.removeItem('wirdlink.parts.v1');
    TestBed.configureTestingModule({ providers: appConfig.providers });
  });
  afterEach(() => localStorage.removeItem('wirdlink.parts.v1'));
  it('keeps the same title on both views and only offers sharing to a participant', async () => {
    const harness = await RouterTestingHarness.create('/wird/salat-nabi');
    expect(harness.routeNativeElement!.querySelector('h1')!.textContent).toBe('Salat ala Nabi');
    const share = harness.routeNativeElement!.querySelector<HTMLButtonElement>(
      'app-wird-header button[aria-label="Partager"]',
    )!;
    expect(share.textContent!.trim()).toBe('');
    expect(share.querySelector('app-icon')).not.toBeNull();
    expect(
      harness.routeNativeElement!.querySelector(
        'app-wird-header button[aria-label="Plus d’options"]',
      ),
    ).toBeNull();
    await harness.navigateByUrl('/wird/salat-nabi/participants');
    expect(harness.routeNativeElement!.querySelector('h1')!.textContent).toBe('Salat ala Nabi');
  });
});
