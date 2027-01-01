import { WIRD_TEST_PROVIDER } from '../../../../testing/wird-fixtures.spec';
import { TestBed } from '@angular/core/testing';
import { RouterTestingHarness } from '@angular/router/testing';
import { appConfig } from '../../../../app.config';
import { WirdStore, Part } from '../../../../core/wird-store';
import { TasbihStore } from '../../data-access/tasbih-store';
import { GoalSound } from '../../data-access/goal-sound';
import { HapticFeedback } from '../../data-access/haptic-feedback';

describe('Tasbih interaction', () => {
  beforeEach(() => TestBed.configureTestingModule({ providers: [WIRD_TEST_PROVIDER] }));
  let part: Part;
  let goal: jasmine.Spy;
  let tap: jasmine.Spy;
  let sound: jasmine.Spy;
  beforeEach(() => {
    localStorage.removeItem('wirdlink.tasbih-options.v1');
    localStorage.removeItem('wirdlink.parts.v1');
    localStorage.removeItem('wirdlink.tasbih.v1');
    TestBed.configureTestingModule({ providers: appConfig.providers });
    part = TestBed.inject(WirdStore).reserve('salat-nabi', 3, 'Awa')!;
    const haptics = TestBed.inject(HapticFeedback);
    goal = spyOn(haptics, 'goal');
    tap = spyOn(haptics, 'tap');
    sound = spyOn(TestBed.inject(GoalSound), 'play');
  });
  afterEach(() => {
    localStorage.removeItem('wirdlink.tasbih-options.v1');
    localStorage.removeItem('wirdlink.parts.v1');
    localStorage.removeItem('wirdlink.tasbih.v1');
  });

  function click(harness: RouterTestingHarness, selector: string): void {
    harness.routeNativeElement!.querySelector<HTMLButtonElement>(selector)!.click();
    harness.detectChanges();
  }

  it('vibrates once on reaching the goal and requires an explicit final confirmation', async () => {
    const harness = await RouterTestingHarness.create('/mes-parts/' + part.id + '/compteur');
    expect(harness.routeNativeElement!.querySelector('.tasbih__finish')).toBeNull();
    for (let count = 0; count < 3; count++) click(harness, '.counter');
    expect(harness.routeNativeElement!.querySelector('.tasbih__guidance')!.textContent).toContain(
      'Objectif atteint',
    );
    expect(goal).toHaveBeenCalledTimes(1);
    expect(sound).toHaveBeenCalledTimes(1);
    expect(tap).not.toHaveBeenCalled();
    expect(TestBed.inject(WirdStore).completed(part.wirdId)).toBe(600);
    expect(
      harness.routeNativeElement!.querySelector<HTMLButtonElement>('.counter')!.disabled,
    ).toBeTrue();
    click(harness, '.counter');
    expect(goal).toHaveBeenCalledTimes(1);
    click(harness, '.tasbih__finish');
    await harness.fixture.whenStable();
    harness.detectChanges();
    expect(TestBed.inject(WirdStore).completed(part.wirdId)).toBe(603);
    expect(harness.routeNativeElement!.querySelector('h1')!.textContent).toBe('Merci !');
  });

  it('supports undo, an optional tap vibration and a confirmed reset without changing the collective count', async () => {
    const harness = await RouterTestingHarness.create('/mes-parts/' + part.id + '/compteur');
    TestBed.inject(TasbihStore).setHapticPreference('onTap', true);
    click(harness, '.counter');
    click(harness, '.counter');
    expect(tap).toHaveBeenCalledTimes(2);
    click(harness, '.tasbih__undo');
    expect(TestBed.inject(TasbihStore).count(part.id)).toBe(1);
    click(harness, '.tasbih-options');
    const buttons = () => [
      ...harness.routeNativeElement!.querySelectorAll<HTMLButtonElement>('dialog button'),
    ];
    buttons()
      .find((button) => button.textContent?.includes('Remettre à zéro'))!
      .click();
    harness.detectChanges();
    expect(TestBed.inject(TasbihStore).count(part.id)).toBe(1);
    buttons()
      .find((button) => button.textContent?.includes('Garder le compteur'))!
      .click();
    harness.detectChanges();
    expect(TestBed.inject(TasbihStore).count(part.id)).toBe(1);
    buttons()
      .find((button) => button.textContent?.includes('Remettre à zéro'))!
      .click();
    harness.detectChanges();
    buttons()
      .find((button) => button.textContent?.includes('Recommencer à zéro'))!
      .click();
    harness.detectChanges();
    expect(TestBed.inject(TasbihStore).count(part.id)).toBe(0);
    expect(TestBed.inject(WirdStore).completed(part.wirdId)).toBe(600);
    expect(TestBed.inject(WirdStore).parts()[0].finished).toBeFalse();
  });

  it('keeps the personal counter available offline but refuses final confirmation', async () => {
    const harness = await RouterTestingHarness.create('/mes-parts/' + part.id + '/compteur');
    spyOnProperty(navigator, 'onLine', 'get').and.returnValue(false);
    window.dispatchEvent(new Event('offline'));
    for (let count = 0; count < 3; count++) click(harness, '.counter');
    expect(TestBed.inject(TasbihStore).count(part.id)).toBe(3);
    expect(
      harness.routeNativeElement!.querySelector<HTMLButtonElement>('.tasbih__finish')!.disabled,
    ).toBeTrue();
    expect(TestBed.inject(WirdStore).parts()[0].finished).toBeFalse();
  });

  it('turns one bead to gold per tap and says when the share is complete', async () => {
    const harness = await RouterTestingHarness.create('/mes-parts/' + part.id + '/compteur');
    const root = harness.routeNativeElement!;
    const said = () =>
      root.querySelectorAll('.counter__bead--said:not(.counter__bead--hidden)').length;
    expect(said()).toBe(0);
    click(harness, '.counter');
    expect(said()).toBe(1);
    click(harness, '.counter');
    click(harness, '.counter');
    expect(said()).toBe(3);
    expect(root.querySelector('.tasbih__guidance')!.textContent).toContain('Objectif atteint');
  });

  it('turns a long share into rounds of 33 beads', async () => {
    const long = TestBed.inject(WirdStore).reserve('salat-nabi', 100, '')!;
    const harness = await RouterTestingHarness.create('/mes-parts/' + long.id + '/compteur');
    const root = harness.routeNativeElement!;
    for (let count = 0; count < 34; count++) click(harness, '.counter');
    expect(root.querySelector('.tasbih__round')!.textContent).toContain('Tour 2 sur 4');
  });

  it('switches between the three models without losing the count', async () => {
    const harness = await RouterTestingHarness.create('/mes-parts/' + part.id + '/compteur');
    const root = harness.routeNativeElement!;
    click(harness, '.counter');
    for (const model of ['round', 'device', 'beads']) {
      click(harness, '.tasbih-options');
      click(harness, `.model[value="${model}"]`);
      const counter = root.querySelector<HTMLButtonElement>('.counter')!;
      expect(counter.dataset['model']).toBe(model);
      expect(counter.getAttribute('aria-label')).toContain('1 sur 3');
      expect(JSON.parse(localStorage.getItem('wirdlink.tasbih-options.v1')!).model).toBe(model);
    }
  });

  it('lets someone use their own tasbih, remembers it and only asks for the end', async () => {
    const harness = await RouterTestingHarness.create('/mes-parts/' + part.id + '/compteur');
    const root = harness.routeNativeElement!;
    click(harness, '.tasbih__own');
    expect(root.querySelector('.counter')).toBeNull();
    expect(root.querySelector('.tasbih__quantity')!.textContent).toContain('3');
    expect(localStorage.getItem('wirdlink.tasbih-options.v1')).toContain('"own":true');
    click(harness, '.tasbih__count-here');
    expect(root.querySelector('.counter')).not.toBeNull();
    click(harness, '.tasbih__own');
    click(harness, '.tasbih__finish');
    await harness.fixture.whenStable();
    harness.detectChanges();
    expect(TestBed.inject(WirdStore).completed(part.wirdId)).toBe(603);
  });

  it('does not offer to leave the counter once counting has started', async () => {
    const harness = await RouterTestingHarness.create('/mes-parts/' + part.id + '/compteur');
    expect(harness.routeNativeElement!.querySelector('.tasbih__own')).not.toBeNull();
    click(harness, '.counter');
    expect(harness.routeNativeElement!.querySelector('.tasbih__own')).toBeNull();
  });

  it('handles missing and already finished shares without an active counter', async () => {
    const harness = await RouterTestingHarness.create('/mes-parts/missing/compteur');
    expect(harness.routeNativeElement!.textContent).toContain('Cette part n’est pas là');
    expect(harness.routeNativeElement!.querySelector('.counter')).toBeNull();
    TestBed.inject(WirdStore).finish(part.id);
    await harness.navigateByUrl('/mes-parts/' + part.id + '/compteur');
    expect(harness.routeNativeElement!.textContent).toContain('Cette part est terminée');
    expect(harness.routeNativeElement!.querySelector('.counter')).toBeNull();
  });
  it('still vibrates on the last tap when per-tap feedback is enabled and the goal pulse is off', async () => {
    const counter = TestBed.inject(TasbihStore);
    counter.setHapticPreference('onTap', true);
    counter.setHapticPreference('atGoal', false);
    const harness = await RouterTestingHarness.create('/mes-parts/' + part.id + '/compteur');
    for (let count = 0; count < 3; count++) click(harness, '.counter');
    expect(tap).toHaveBeenCalledTimes(3);
    expect(goal).not.toHaveBeenCalled();
    expect(TestBed.inject(WirdStore).parts()[0].finished).toBeFalse();
  });
  it('keeps confirmation explicit and prevents repeated actions while it is pending', async () => {
    const store = TestBed.inject(WirdStore);
    let resolveConfirmation: (value: boolean) => void = () => undefined;
    const confirmation = new Promise<boolean>((resolve) => {
      resolveConfirmation = resolve;
    });
    const finish = spyOn(store, 'finishPart').and.returnValue(confirmation);
    const harness = await RouterTestingHarness.create('/mes-parts/' + part.id + '/compteur');
    for (let count = 0; count < 3; count++) click(harness, '.counter');
    click(harness, '.tasbih__finish');
    const button = harness.routeNativeElement!.querySelector<HTMLButtonElement>('.tasbih__finish')!;
    expect(button.disabled).toBeTrue();
    expect(button.textContent).toContain('Confirmation');
    click(harness, '.tasbih__finish');
    expect(finish).toHaveBeenCalledTimes(1);
    resolveConfirmation(false);
    await harness.fixture.whenStable();
    harness.detectChanges();
    expect(button.disabled).toBeFalse();
    expect(TestBed.inject(TasbihStore).count(part.id)).toBe(3);
  });
});
