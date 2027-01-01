import { Directive, ElementRef, NgZone, OnDestroy, inject } from '@angular/core';

/** Finger tremors must not make the header blink. */
const MOVE = 8;
const TOP = 72;
/** From here the page title is behind the header. */
const TITLE = 48;

/**
 * The page header leaves while reading down, and comes back at once on the way up.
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
    this.area.classList.toggle('is-titled', top > TITLE);
    if (top <= TOP) this.area.classList.remove('is-reading');
    else if (Math.abs(top - this.last) < MOVE) return;
    else this.area.classList.toggle('is-reading', top > this.last);
    this.last = top;
  };

  constructor() {
    inject(NgZone).runOutsideAngular(() =>
      this.area.addEventListener('scroll', this.follow, { passive: true }),
    );
  }

  ngOnDestroy(): void {
    this.area.removeEventListener('scroll', this.follow);
  }
}
