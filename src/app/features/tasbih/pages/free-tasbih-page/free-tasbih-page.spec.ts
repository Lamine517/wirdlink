import { TestBed } from '@angular/core/testing';
import { RouterTestingHarness } from '@angular/router/testing';
import { appConfig } from '../../../../app.config';
import { WIRD_TEST_PROVIDER } from '../../../../testing/wird-fixtures.spec';
import { GoalSound } from '../../data-access/goal-sound';
import { HapticFeedback } from '../../data-access/haptic-feedback';
import { TasbihOptions } from '../../data-access/tasbih-options';

const KEY = 'wirdlink.tasbih-options.v1';

describe('Free tasbih', () => {
  let goal: jasmine.Spy;
  let sound: jasmine.Spy;

  function setUp(): void {
    TestBed.configureTestingModule({ providers: [...appConfig.providers, WIRD_TEST_PROVIDER] });
    goal = spyOn(TestBed.inject(HapticFeedback), 'goal');
    sound = spyOn(TestBed.inject(GoalSound), 'play');
  }
  function click(harness: RouterTestingHarness, selector: string): void {
    harness.routeNativeElement!.querySelector<HTMLButtonElement>(selector)!.click();
    harness.detectChanges();
  }
  beforeEach(() => localStorage.removeItem(KEY));
  afterEach(() => localStorage.removeItem(KEY));

  it('counts at once, signals each round of 33 and goes on', async () => {
    setUp();
    const harness = await RouterTestingHarness.create('/tasbih');
    for (let count = 0; count < 34; count++) click(harness, '.counter');
    expect(goal).toHaveBeenCalledTimes(1);
    expect(sound).toHaveBeenCalledTimes(1);
    expect(harness.routeNativeElement!.querySelector('.counter')!.textContent).toContain('Tour 2');
    expect(JSON.parse(localStorage.getItem(KEY)!).free).toBe(34);
  });

  it('restores a count that was restarted by mistake', async () => {
    setUp();
    const harness = await RouterTestingHarness.create('/tasbih');
    const options = TestBed.inject(TasbihOptions);
    for (let count = 0; count < 5; count++) click(harness, '.counter');
    click(harness, '.tasbih__undo');
    expect(options.free()).toBe(4);
    click(harness, '.tasbih__restart');
    expect(options.free()).toBe(0);
    click(harness, '.tasbih__restore');
    expect(options.free()).toBe(4);
  });

  it('keeps usable defaults when the saved state is damaged', () => {
    localStorage.setItem(KEY, '{"model":"unknown","sound":"x","free":-4}');
    setUp();
    const options = TestBed.inject(TasbihOptions);
    expect([options.model(), options.sound(), options.free()]).toEqual(['beads', true, 0]);
  });
});
