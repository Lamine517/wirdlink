import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { SupportPage } from './support-page';
import { AppConfig, DEFAULT_DONATIONS } from '../../../../core/config/app-config';

describe('Support page', () => {
  beforeEach(() =>
    TestBed.configureTestingModule({ imports: [SupportPage], providers: [provideRouter([])] }),
  );

  function setup() {
    const fixture = TestBed.createComponent(SupportPage);
    fixture.detectChanges();
    const element = fixture.nativeElement as HTMLElement;
    const wave = () => element.querySelector<HTMLButtonElement>('.payment-method--wave')!;
    return { fixture, element, wave };
  }

  it('suggests amounts and accepts another amount within the limits', () => {
    const { fixture, element, wave } = setup();
    expect(element.querySelectorAll('.support-amounts button').length).toBe(5);
    expect(wave().disabled).toBeFalse();
    expect(wave().textContent).toContain('1');
    expect(element.querySelector('#support-custom')).toBeNull();
    element.querySelector<HTMLButtonElement>('.support-other')!.click();
    fixture.detectChanges();
    const input = element.querySelector<HTMLInputElement>('#support-custom')!;
    input.value = '50';
    input.dispatchEvent(new Event('input'));
    fixture.detectChanges();
    expect(wave().disabled).toBeTrue();
    expect(element.querySelector('.support-hint[role="alert"]')).not.toBeNull();
    input.value = '3000';
    input.dispatchEvent(new Event('input'));
    fixture.detectChanges();
    expect(wave().disabled).toBeFalse();
    expect(wave().textContent).toContain('3');
  });

  it('follows the back office settings', () => {
    TestBed.inject(AppConfig).donations.set({
      ...DEFAULT_DONATIONS,
      amounts: [250, 750],
      number: '771234567',
      orange: false,
    });
    const { fixture, element } = setup();
    expect(element.querySelectorAll('.support-amounts button').length).toBe(3);
    expect(element.querySelector('.payment-method--orange')).toBeNull();
    element.querySelector<HTMLButtonElement>('.payment-method--wave')!.click();
    fixture.detectChanges();
    expect(element.querySelector('.payment-number')?.textContent).toContain('77 123 45 67');

    TestBed.inject(AppConfig).donations.set({ ...DEFAULT_DONATIONS, enabled: false });
    fixture.detectChanges();
    expect(element.querySelector('.support-amounts')).toBeNull();
    expect(element.textContent).toContain('pas ouverts');
  });

  for (const method of ['wave', 'orange']) {
    it(`gives the ${method} number with the chosen amount`, () => {
      const { fixture, element } = setup();
      element.querySelectorAll<HTMLButtonElement>('.support-amounts button')[3].click();
      element.querySelector<HTMLButtonElement>('.payment-method--' + method)!.click();
      fixture.detectChanges();
      expect(element.querySelector('.payment-number')?.textContent).toContain('76 557 83 79');
      expect(element.querySelector('.payment-step')?.textContent).toContain('5');
      expect(element.querySelector('.payment-hint')?.textContent).toContain(
        method === 'wave' ? 'Wave' : 'Max it',
      );
    });
  }
});
