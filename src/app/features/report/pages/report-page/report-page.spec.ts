import { TestBed } from '@angular/core/testing';
import { ActivatedRoute, convertToParamMap, provideRouter } from '@angular/router';
import { RateLimitError } from '../../../../core/services/frontend-gateway';
import { NetworkStatus } from '../../../../core/services/network-status';
import { WirdStore } from '../../../../core/wird-store';
import { ReportApi } from '../../data-access/report-api';
import { ReportPage } from './report-page';

describe('Report page', () => {
  let api: jasmine.SpyObj<ReportApi>;

  function open() {
    api = jasmine.createSpyObj<ReportApi>('ReportApi', ['send']);
    api.send.and.resolveTo();
    TestBed.configureTestingModule({
      imports: [ReportPage],
      providers: [
        provideRouter([]),
        { provide: ReportApi, useValue: api },
        { provide: NetworkStatus, useValue: { online: () => true } },
        { provide: WirdStore, useValue: { wirds: () => [{ id: 'w', title: 'Salat ala Nabi' }] } },
        {
          provide: ActivatedRoute,
          useValue: { snapshot: { paramMap: convertToParamMap({ id: 'w' }) } },
        },
      ],
    });
    const fixture = TestBed.createComponent(ReportPage);
    fixture.detectChanges();
    const page = fixture.nativeElement as HTMLElement;
    const button = () => page.querySelector<HTMLButtonElement>('button[type="submit"]')!;
    const choose = (index: number) => {
      page.querySelectorAll<HTMLInputElement>('input[type="radio"]')[index].click();
      fixture.detectChanges();
    };
    const write = (text: string) => {
      const field = page.querySelector('textarea')!;
      field.value = text;
      field.dispatchEvent(new Event('input'));
      fixture.detectChanges();
    };
    return { fixture, page, button, choose, write };
  }

  it('sends one reason without asking for anything else', async () => {
    const { fixture, page, button, choose } = open();
    expect(page.textContent).toContain('Salat ala Nabi');
    expect(button().disabled).toBeTrue();
    choose(3);
    button().click();
    await fixture.whenStable();
    fixture.detectChanges();
    expect(api.send).toHaveBeenCalledOnceWith('w', 'money', '');
    expect(page.textContent).toContain('C’est envoyé, merci');
  });

  it('asks for a few words when the reason is something else', () => {
    const { page, button, choose, write } = open();
    choose(5);
    expect(button().disabled).toBeTrue();
    expect(page.textContent).toContain('Écrivez ce que vous avez vu.');
    write('   ');
    expect(button().disabled).toBeTrue();
    write('Ce wird copie le mien');
    expect(button().disabled).toBeFalse();
  });

  it('keeps the answer and explains when sending fails', async () => {
    const { fixture, page, button, choose } = open();
    api.send.and.rejectWith(new RateLimitError());
    choose(0);
    button().click();
    await fixture.whenStable();
    fixture.detectChanges();
    expect(page.querySelector('[role="alert"]')?.textContent).toContain('Réessayez demain');
    expect(button().disabled).toBeFalse();
  });
});
