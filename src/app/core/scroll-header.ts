import { Directive, ElementRef, NgZone, OnDestroy, inject } from '@angular/core';

/** Finger tremors must not make the header blink. */
const MOVE = 8;
const TOP = 72;
/** Height of the bar at the top: a title above this line is out of sight. */
const BAR = 56;
/** Used when a page has no title. */
const TITLE = 48;

/**
 * The page header leaves while reading down, and comes back at once on the way up.
 * Once the page title is out of sight, its name stays at the top, next to the back arrow.
 * The state is a class on the scrolling area; `_ui.scss` moves the headers.
 */
@Directive({ selector: '[appScrollHeader]' })
export class ScrollHeader implements OnDestroy {
  private readonly area = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
  private last = 0;
  private readonly follow = () => {
    const limit = this.area.scrollHeight - this.area.clientHeight;
    const top = Math.min(Math.max(this.area.scrollTop, 0), Math.max(limit, 0));
    this.area.classList.toggle('is-scrolled', top > 4);
    this.showTitle(top);
    if (top <= TOP) this.area.classList.remove('is-reading');
    else if (Math.abs(top - this.last) < MOVE) return;
    else this.area.classList.toggle('is-reading', top > this.last);
    this.last = top;
  };

  private showTitle(top: number): void {
    const title = this.area.querySelector<HTMLElement>('.app-page-view h1');
    const titled =
      top > 4 &&
      (title
        ? title.getBoundingClientRect().bottom <= this.area.getBoundingClientRect().top + BAR
        : top > TITLE);
    this.area.classList.toggle('is-titled', titled);
    const bar = this.area.querySelector('.title-bar span');
    // The home page and the wird pages have their own header.
    const own = this.area.querySelector('.app-page-view :is(.page-header, .wird-header__toolbar)');
    const text = titled && !own ? (title?.textContent?.trim() ?? '') : '';
    if (bar && bar.textContent !== text) bar.textContent = text;
  }

  constructor() {
    inject(NgZone).runOutsideAngular(() =>
      this.area.addEventListener('scroll', this.follow, { passive: true }),
    );
  }

  ngOnDestroy(): void {
    this.area.removeEventListener('scroll', this.follow);
  }
}
