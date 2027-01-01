import { WIRD_TEST_PROVIDER } from '../../../../testing/wird-fixtures.spec';
import { TestBed } from '@angular/core/testing';
import { RouterTestingHarness } from '@angular/router/testing';
import { appConfig } from '../../../../app.config';
import { WirdStore } from '../../../../core/wird-store';

describe('My grouped parts', () => {
  beforeEach(() => TestBed.configureTestingModule({ providers: [WIRD_TEST_PROVIDER] }));
  beforeEach(() => {
    localStorage.removeItem('wirdlink.parts.v1');
    TestBed.configureTestingModule({ providers: appConfig.providers });
  });
  afterEach(() => localStorage.removeItem('wirdlink.parts.v1'));
  it('groups repeated participations and searches without altering totals', async () => {
    const store = TestBed.inject(WirdStore);
    for (const quantity of [200, 150, 10]) {
      const part = store.reserve('salat-nabi', quantity, 'Mamy');
      store.finish(part!.id);
    }
    store.reserve('salat-fatihi', 5, 'Awa');
    const harness = await RouterTestingHarness.create('/mes-parts');
    const root = harness.routeNativeElement!;
    const pending = () => root.querySelectorAll('app-part-card article');
    const done = () => root.querySelectorAll('.parts-done li');
    expect(pending().length).toBe(1);
    expect(pending()[0].textContent).toContain('Encore 5 à lire');
    expect(done().length).toBe(1);
    expect(done()[0].textContent).toContain('360');
    // A short list needs no search; a long one does.
    expect(root.querySelector('#parts-search')).toBeNull();
    store.parts.update((parts) => [
      ...parts,
      ...['a', 'b', 'c', 'd', 'e'].map((id) => ({
        id,
        wirdId: id,
        quantity: 1,
        name: '',
        finished: true,
      })),
    ]);
    harness.detectChanges();
    const search = harness.routeNativeElement!.querySelector<HTMLInputElement>('#parts-search')!;
    search.value = 'mamy';
    search.dispatchEvent(new Event('input'));
    harness.detectChanges();
    expect(pending().length).toBe(0);
    expect(done().length).toBe(1);
    expect(done()[0].textContent).toContain('360');
    search.value = 'inconnu';
    search.dispatchEvent(new Event('input'));
    harness.detectChanges();
    expect(harness.routeNativeElement!.querySelector('app-empty-state')?.textContent).toContain(
      'Aucun résultat',
    );
  });
});
