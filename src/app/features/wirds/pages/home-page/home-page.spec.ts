import { TestBed } from '@angular/core/testing';
import { RouterTestingHarness } from '@angular/router/testing';
import { appConfig } from '../../../../app.config';
import { WIRD_SEED, Wird, WirdStore } from '../../../../core/wird-store';

const DAY = 86_400_000;
const ago = (days: number) => new Date(Date.now() - days * DAY).toISOString();

function daily(id: string): Wird {
  return {
    id,
    title: 'Wird ' + id,
    recurrence: 'Tous les jours',
    visibility: 'public',
    target: 100,
    completed: 0,
    startDate: ago(20).slice(0, 10),
  };
}

describe('Home page and daily habits', () => {
  let harness: RouterTestingHarness;
  const page = () => harness.routeNativeElement!;
  const titles = () =>
    [...page().querySelectorAll('.wird-card__title')].map((title) => title.textContent?.trim());

  async function open(wirdId: string, days: number, finished = true): Promise<void> {
    TestBed.inject(WirdStore).parts.set([
      { id: 'habit', wirdId, quantity: 30, name: '', finished, createdAt: ago(days) },
      { id: 'older', wirdId: 'b', quantity: 5, name: '', finished: true, createdAt: ago(9) },
    ]);
    harness = await RouterTestingHarness.create('/');
    harness.detectChanges();
  }

  beforeEach(() => {
    localStorage.removeItem('wirdlink.parts.v1');
    TestBed.configureTestingModule({
      providers: [
        ...appConfig.providers,
        { provide: WIRD_SEED, useValue: [daily('a'), daily('b')] },
      ],
    });
  });
  afterEach(() => localStorage.removeItem('wirdlink.parts.v1'));

  it('offers the usual wird while nothing was taken today', async () => {
    await open('b', 2);
    const card = page().querySelector('app-daily-wird')!;
    expect(card.textContent).toContain('Wird b');
    expect(card.textContent).toContain('30');
    expect(card.querySelector('a')?.getAttribute('href')).toBe('/wird/b');
  });

  it('moves a wird already done today after the one still waiting', async () => {
    await open('a', 0);
    expect(page().querySelector('app-daily-wird')?.textContent).toContain('Wird b');
    expect(titles()).toEqual(['Wird b', 'Wird a']);
  });

  it('leaves the place to a part in progress', async () => {
    await open('a', 0, false);
    expect(page().querySelector('app-daily-wird')).toBeNull();
    expect(page().querySelector('app-resume-part')).not.toBeNull();
  });

  it('shows neither a count, a filter nor an invitation before the wirds arrive', async () => {
    const store = TestBed.inject(WirdStore);
    store.wirds.set([]);
    store.loading.set(true);
    harness = await RouterTestingHarness.create('/');
    harness.detectChanges();
    expect(page().querySelector('app-wird-filters')).toBeNull();
    expect(page().querySelector('app-install-app')).toBeNull();
    expect(page().querySelector('.skeleton')).not.toBeNull();
  });
});
