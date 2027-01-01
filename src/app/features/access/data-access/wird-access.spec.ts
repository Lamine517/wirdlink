import { TestBed } from '@angular/core/testing';
import {
  ActivatedRouteSnapshot,
  RouterStateSnapshot,
  UrlTree,
  convertToParamMap,
} from '@angular/router';
import { WirdStore } from '../../../core/wird-store';
import { WIRD_WAIT, readableWird } from './wird-access';

describe('Opening a wird on a slow connection', () => {
  it('goes back to the home page, which offers to try again', async () => {
    const silent = {
      remote: true,
      wirds: () => [],
      ensure: () => new Promise<void>(() => undefined),
    };
    TestBed.configureTestingModule({
      providers: [
        { provide: WirdStore, useValue: silent },
        { provide: WIRD_WAIT, useValue: 10 },
      ],
    });
    const route = {
      paramMap: convertToParamMap({ id: 'far-away' }),
      routeConfig: null,
    } as ActivatedRouteSnapshot;
    const result = await TestBed.runInInjectionContext(() =>
      readableWird(route, {} as RouterStateSnapshot),
    );
    expect((result as UrlTree).toString()).toBe('/?retry=true');
  });
});
