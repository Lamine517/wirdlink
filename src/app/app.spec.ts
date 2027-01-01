import { WIRD_TEST_PROVIDER } from './testing/wird-fixtures.spec';
import { Router } from '@angular/router';
import { TestBed } from '@angular/core/testing';
import { appConfig } from './app.config';
import { RouterTestingHarness } from '@angular/router/testing';
import { App } from './app';
import { FRONTEND_GATEWAY } from './core/services/frontend-gateway';
import { gatewayStub } from './testing/frontend-gateway.spec';

describe('WirdLink navigation', () => {
  beforeEach(() => TestBed.configureTestingModule({ providers: [WIRD_TEST_PROVIDER] }));
  async function waitForSheetClose(dialog: HTMLDialogElement): Promise<void> {
    for (let attempt = 0; attempt < 30 && dialog.open; attempt++) {
      await new Promise<void>((resolve) => setTimeout(resolve, 16));
    }
    expect(dialog.open).toBeFalse();
  }

  beforeEach(() => {
    localStorage.removeItem('wirdlink.parts.v1');
    TestBed.configureTestingModule({
      imports: [App],
      providers: [...appConfig.providers, { provide: FRONTEND_GATEWAY, useValue: gatewayStub() }],
    });
  });
  afterEach(() => {
    localStorage.removeItem('wirdlink.parts.v1');
    localStorage.removeItem('wirdlink.tasbih-options.v1');
  });

  it('offers the four main destinations', () => {
    const fixture = TestBed.createComponent(App);
    fixture.detectChanges();
    const element = fixture.nativeElement as HTMLElement;
    expect(element.querySelectorAll('nav a').length).toBe(4);
    expect([...element.querySelectorAll('nav a')].map((link) => link.textContent?.trim())).toEqual([
      'Accueil',
      'Tasbih',
      'Mes parts',
      'Créer',
    ]);
  });

  it('takes a part and completes it through the participant screens', async () => {
    const harness = await RouterTestingHarness.create('/wird/salat-nabi');
    const form = harness.routeNativeElement!.querySelector('form')!;
    const input = form.querySelector<HTMLInputElement>('#quantity')!;
    input.value = '10';
    input.dispatchEvent(new Event('input'));
    form.dispatchEvent(new Event('submit', { bubbles: true, cancelable: true }));
    await harness.fixture.whenStable();
    harness.detectChanges();
    // One tap on « Je commence » leads straight to the counter.
    expect(harness.routeNativeElement!.querySelector('.counter')?.textContent).toContain('sur 10');
    // With one's own tasbih, WirdLink only asks for the end.
    harness.routeNativeElement!.querySelector<HTMLButtonElement>('.tasbih__own')!.click();
    harness.detectChanges();
    harness.routeNativeElement!.querySelector<HTMLButtonElement>('.tasbih__finish')!.click();
    await harness.fixture.whenStable();
    harness.detectChanges();
    expect(harness.routeNativeElement!.textContent).toContain('Merci !');
    expect(harness.routeNativeElement!.textContent).toContain('390');
  });

  it('prepares a first quantity so that one tap is enough to begin', async () => {
    const harness = await RouterTestingHarness.create('/wird/salat-nabi');
    harness.detectChanges();
    const root = harness.routeNativeElement!;
    expect(root.querySelector<HTMLInputElement>('#quantity')!.value).toBe('50');
    expect(
      root.querySelector<HTMLButtonElement>('.participation-form__submit')!.disabled,
    ).toBeFalse();
  });

  it('offers on the home page to carry on with the share being counted', async () => {
    localStorage.setItem(
      'wirdlink.parts.v1',
      JSON.stringify({
        parts: [{ id: 'p', wirdId: 'salat-fatihi', quantity: 12, name: '', finished: false }],
        name: '',
      }),
    );
    const harness = await RouterTestingHarness.create('/');
    const resume = harness.routeNativeElement!.querySelector('app-resume-part')!;
    expect(resume.textContent).toContain('Salatoul Fatihi');
    expect(resume.querySelector('a')!.getAttribute('href')).toBe('/mes-parts/p/compteur');
  });

  it('lists open wirds without a completed section and handles unknown links', async () => {
    const harness = await RouterTestingHarness.create('/');
    expect(harness.routeNativeElement!.querySelectorAll('app-wird-card').length).toBeGreaterThan(0);
    expect(harness.routeNativeElement!.querySelector('.finished')).toBeNull();
    await harness.navigateByUrl('/wird/inconnu');
    expect(harness.routeNativeElement!.textContent).toContain('Ce wird n’est pas là');
  });
  it('lists the wirds I take part in before the others', async () => {
    localStorage.setItem(
      'wirdlink.parts.v1',
      JSON.stringify({
        parts: [{ id: 'p', wirdId: 'salat-fatihi', quantity: 1, name: '', finished: false }],
        name: '',
      }),
    );
    const harness = await RouterTestingHarness.create('/');
    const element = harness.routeNativeElement!;
    const titles = [...element.querySelectorAll('app-wird-card h2')].map((h) =>
      h.textContent?.trim(),
    );
    expect(titles[0]).toBe('1 000 Salatoul Fatihi');
    expect(element.querySelector('.wird-list__title')?.textContent).toContain('Autres wirds');
  });
  it('explains invalid input without creating a part', async () => {
    const harness = await RouterTestingHarness.create('/wird/salat-nabi');
    const input = harness.routeNativeElement!.querySelector<HTMLInputElement>('#quantity')!;
    input.value = '401';
    input.dispatchEvent(new Event('input'));
    harness
      .routeNativeElement!.querySelector('form')!
      .dispatchEvent(new Event('submit', { bubbles: true, cancelable: true }));
    harness.detectChanges();
    expect(harness.routeNativeElement!.querySelector('[role="alert"]')?.textContent).toContain(
      'entre 1 et 400',
    );
    expect(localStorage.getItem('wirdlink.parts.v1')).toBeNull();
  });

  it('filters recurrence and selects the whole remaining quantity', async () => {
    const harness = await RouterTestingHarness.create('/');
    harness
      .routeNativeElement!.querySelector<HTMLButtonElement>('[aria-controls="filters"]')!
      .click();
    harness.detectChanges();
    const dialog = harness.routeNativeElement!.querySelector<HTMLDialogElement>('#filters')!;
    expect(dialog.open).toBeTrue();
    harness
      .routeNativeElement!.querySelector<HTMLButtonElement>('button[value="Tous les jours"]')!
      .click();
    harness.detectChanges();
    expect(harness.routeNativeElement!.querySelectorAll('article').length).toBe(1);
    expect(harness.routeNativeElement!.querySelector('article')?.textContent).toContain(
      'Salatoul Fatihi',
    );
    dialog.querySelector<HTMLButtonElement>('.bottom-sheet__close')!.click();
    harness.detectChanges();
    await waitForSheetClose(dialog);
    await harness.navigateByUrl('/wird/salat-nabi');
    const buttons = [
      ...harness.routeNativeElement!.querySelectorAll<HTMLButtonElement>('.choice-list button'),
    ];
    buttons.find((button) => button.value === 'all')!.click();
    harness.detectChanges();
    expect(harness.routeNativeElement!.querySelector<HTMLInputElement>('#quantity')!.value).toBe(
      '400',
    );
  });
  it('marks an excessive quantity immediately and clears the error after correction', async () => {
    const harness = await RouterTestingHarness.create('/wird/salat-nabi');
    const input = harness.routeNativeElement!.querySelector<HTMLInputElement>('#quantity')!;
    input.value = '1500';
    input.dispatchEvent(new Event('input'));
    harness.detectChanges();
    expect(input.getAttribute('aria-invalid')).toBe('true');
    expect(input.classList.contains('quantity-counter__input--invalid')).toBeTrue();
    expect(harness.routeNativeElement!.querySelector('#quantity-error')?.textContent).toContain(
      'Il ne reste que 400',
    );
    input.value = '10';
    input.dispatchEvent(new Event('input'));
    harness.detectChanges();
    expect(input.getAttribute('aria-invalid')).toBe('false');
    expect(harness.routeNativeElement!.querySelector('#quantity-error')).toBeNull();
  });

  it('shows a reusable empty state and opens the creation templates', async () => {
    const harness = await RouterTestingHarness.create('/mes-parts');
    expect(harness.routeNativeElement!.querySelector('app-empty-state h2')?.textContent).toContain(
      'pas encore participé',
    );
    expect(
      harness.routeNativeElement!.querySelector('app-empty-state a')?.getAttribute('href'),
    ).toBe('/');
    await harness.navigateByUrl('/creer');
    expect(harness.routeNativeElement!.querySelector('h1')?.textContent).toBe('Créer un wird');
    expect(harness.routeNativeElement!.querySelectorAll('.template-card').length).toBe(5);
  });

  it('clears filter choices and closes the sheet on backdrop interaction', async () => {
    const harness = await RouterTestingHarness.create('/');
    harness
      .routeNativeElement!.querySelector<HTMLButtonElement>('[aria-controls="filters"]')!
      .click();
    harness.detectChanges();
    harness
      .routeNativeElement!.querySelector<HTMLButtonElement>('button[value="Chaque semaine"]')!
      .click();
    harness.detectChanges();
    const weekly = harness.routeNativeElement!.querySelectorAll('article');
    expect(weekly.length).toBe(1);
    expect(weekly[0].textContent).toContain('Chaque vendredi');
    const clear = [
      ...harness.routeNativeElement!.querySelectorAll<HTMLButtonElement>('dialog button'),
    ].find((button) => button.textContent?.trim() === 'Tout effacer')!;
    clear.click();
    harness.detectChanges();
    expect(harness.routeNativeElement!.querySelectorAll('article').length).toBe(2);
    const dialog = harness.routeNativeElement!.querySelector<HTMLDialogElement>('#filters')!;
    dialog.click();
    harness.detectChanges();
    await waitForSheetClose(dialog);
  });
  it('marks the matching menu section on nested pages', async () => {
    const fixture = TestBed.createComponent(App);
    const router = TestBed.inject(Router);
    fixture.detectChanges();
    for (const [route, link] of [
      ['/creer/contenu', '/creer'],
      ['/tasbih', '/tasbih'],
      ['/mes-parts', '/mes-parts'],
      ['/wird/salat-nabi', '/'],
    ]) {
      await router.navigateByUrl(route);
      await fixture.whenStable();
      fixture.detectChanges();
      const active = (fixture.nativeElement as HTMLElement).querySelector(
        '.bottom-nav a[aria-current="page"]',
      );
      expect(active?.getAttribute('href')).toBe(link);
      expect(active?.querySelector('app-icon')).not.toBeNull();
    }
    await router.navigateByUrl('/preferences');
    await fixture.whenStable();
    fixture.detectChanges();
    expect(
      (fixture.nativeElement as HTMLElement).querySelector('.bottom-nav [aria-current="page"]'),
    ).toBeNull();
  });
});
