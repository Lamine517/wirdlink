import { ScrollHeader } from './core/scroll-header';
import { AppUpdateNotice } from './shared/components/app-update-notice/app-update-notice';
import { CycleReminder } from './shared/components/cycle-reminder/cycle-reminder';
import { I18nService } from './core/services/i18n';
import { Translate } from './shared/pipes/translate';
import { Appearance } from './core/services/appearance';
import { NavigationHistory } from './core/services/navigation-history';
import { DeviceInstall } from './core/services/device-install';
import { NetworkStatus } from './core/services/network-status';
import { NavigationEnd, NavigationStart, Router } from '@angular/router';
import { filter, map, tap } from 'rxjs';
import { takeUntilDestroyed, toSignal } from '@angular/core/rxjs-interop';
import { Icon } from './shared/components/icon/icon';
import { DesktopIntro } from './shared/components/desktop-companion/desktop-intro';
import { DesktopShare } from './shared/components/desktop-companion/desktop-share';
import {
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  DestroyRef,
  afterNextRender,
  computed,
  inject,
  signal,
  viewChild,
} from '@angular/core';
import { AppConfig } from './core/config/app-config';
import { WirdStore } from './core/wird-store';
import { RouterLink, RouterOutlet } from '@angular/router';

@Component({
  selector: 'app-root',
  imports: [
    ScrollHeader,
    AppUpdateNotice,
    CycleReminder,
    Translate,
    RouterOutlet,
    RouterLink,
    Icon,
    DesktopIntro,
    DesktopShare,
  ],
  templateUrl: './app.html',
  styleUrl: './app.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class App {
  protected readonly year = new Date().getFullYear();
  protected readonly i18n = inject(I18nService);
  protected readonly homeEntered = signal(false);
  protected readonly navigation = inject(NavigationHistory);
  private readonly router = inject(Router);
  private readonly url = toSignal(
    this.router.events.pipe(
      filter((event): event is NavigationEnd => event instanceof NavigationEnd),
      tap((event) => {
        if (event.urlAfterRedirects === '/') this.homeEntered.set(true);
      }),
      map((event) => event.urlAfterRedirects),
    ),
    { initialValue: this.router.url },
  );
  protected readonly section = computed(() => {
    const url = this.url();
    if (/^\/(creer|connexion)(?:\/|$)/.test(url) || url === '/partage') return 'create';
    if (url.split(/[?#]/)[0] === '/tasbih') return 'tasbih';
    if (/^\/(mes-parts|merci)(?:\/|$)/.test(url)) return 'parts';
    return url === '/' || /^\/wird\//.test(url) ? 'home' : 'none';
  });
  protected readonly sharePath = computed(() => {
    const match = this.url().match(/^\/(?:wird|merci|partage)\/([a-z0-9-]+)(?:\/|\?|$)/);
    const wird = this.store
      .wirds()
      .find((item) => item.id === match?.[1] && item.visibility === 'public');
    return wird ? '/wird/' + wird.id : '/';
  });
  protected readonly shareUrl = computed(() => window.location.origin + this.sharePath());
  protected readonly store = inject(WirdStore);
  protected readonly config = inject(AppConfig);
  protected readonly network = inject(NetworkStatus);
  protected readonly installation = inject(DeviceInstall);
  protected readonly appearance = inject(Appearance);
  private readonly destroyRef = inject(DestroyRef);
  private routeActivated = false;
  /** Until the first page is there, a slow connection must not look like an empty app. */
  protected readonly opened = signal(false);
  private pageAnimation?: Animation;
  private readonly pageView = viewChild<ElementRef<HTMLElement>>('pageView');
  private readonly content = viewChild<ElementRef<HTMLElement>>('content');
  private readonly phoneFrame = window.matchMedia('(max-width: 699px)');

  /** Where the person was on each page, to find the same place on the way back. */
  private readonly places = new Map<string, number>();

  constructor() {
    this.router.events
      .pipe(
        filter((event) => event instanceof NavigationStart),
        takeUntilDestroyed(),
      )
      .subscribe(() => {
        this.places.set(this.url(), this.content()?.nativeElement.scrollTop ?? 0);
      });
    afterNextRender(() => this.followVisibleScreen());
  }

  /** The menu stays at the bottom of what the person actually sees. */
  private followVisibleScreen(): void {
    const viewport = window.visualViewport;
    const apply = () => {
      const root = document.documentElement;
      if (!this.phoneFrame.matches || !viewport) {
        root.style.removeProperty('--app-visible-height');
        root.style.removeProperty('--app-viewport-offset');
        return;
      }
      root.style.setProperty('--app-visible-height', `${viewport.height}px`);
      root.style.setProperty('--app-viewport-offset', `${viewport.offsetTop}px`);
    };
    apply();
    viewport?.addEventListener('resize', apply);
    viewport?.addEventListener('scroll', apply);
    this.phoneFrame.addEventListener('change', apply);
    this.destroyRef.onDestroy(() => {
      viewport?.removeEventListener('resize', apply);
      viewport?.removeEventListener('scroll', apply);
      this.phoneFrame.removeEventListener('change', apply);
      document.documentElement.style.removeProperty('--app-visible-height');
      document.documentElement.style.removeProperty('--app-viewport-offset');
    });
  }

  /** Touching the tab already open goes back to the top, as in other phone apps. */
  protected backToTop(path: string): void {
    if (this.url().split(/[?#]/)[0] !== path) return;
    const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    this.content()?.nativeElement.scrollTo({ top: 0, behavior: still ? 'auto' : 'smooth' });
  }

  protected resetScroll(): void {
    const animate = this.routeActivated;
    this.routeActivated = true;
    this.opened.set(true);
    queueMicrotask(() => {
      if (this.destroyRef.destroyed) return;
      const content = this.content()?.nativeElement;
      const place = this.navigation.returning() ? (this.places.get(this.router.url) ?? 0) : 0;
      content?.scrollTo({ top: place });
      // The page may still be drawing its list.
      if (place) requestAnimationFrame(() => content?.scrollTo({ top: place }));
      content?.focus({ preventScroll: true });
      this.pageAnimation?.cancel();
      const page = this.pageView()?.nativeElement;
      const travel = this.navigation.travel();
      if (
        animate &&
        page &&
        travel !== 'none' &&
        !window.matchMedia('(prefers-reduced-motion: reduce)').matches
      ) {
        this.pageAnimation = page.animate(
          [
            { opacity: 0.72, transform: `translateX(${travel === 'back' ? '-18%' : '18%'})` },
            { opacity: 1, transform: 'translateX(0)' },
          ],
          { duration: 240, easing: 'cubic-bezier(0.2, 0.8, 0.2, 1)' },
        );
      }
    });
  }
}
