import { ChangeDetectionStrategy, Component, computed, inject, input, output } from '@angular/core';
import { DecimalPipe } from '@angular/common';
import { Translate } from '../../../../shared/pipes/translate';
import { ROUND, TasbihOptions } from '../../data-access/tasbih-options';

/** The string hangs as a wide arc; beads slide along it from right to left. */
const ARC = { x: 160, y: -190, radius: 380 };
const PITCH = 36;
const GAP = 34;
const AROUND = 6;
const POOL = AROUND * 2;

/** The seven bars of a counter digit, then the bars lit for each digit. */
const BARS: Record<string, string> = {
  a: 'M1.6 1H10.4L8.2 3.2H3.8Z',
  b: 'M11 1.6V9.5L8.8 8.3V3.8Z',
  c: 'M11 10.5V18.4L8.8 16.2V11.7Z',
  d: 'M1.6 19H10.4L8.2 16.8H3.8Z',
  e: 'M1 10.5V18.4L3.2 16.2V11.7Z',
  f: 'M1 1.6V9.5L3.2 8.3V3.8Z',
  g: 'M1.7 10L3.4 8.9H8.6L10.3 10L8.6 11.1H3.4Z',
};
const DIGITS = [
  'abcdef',
  'bc',
  'abdeg',
  'abcdg',
  'bcfg',
  'acdfg',
  'acdefg',
  'abc',
  'abcdefg',
  'abcdfg',
].map((bars) => [...bars].map((bar) => BARS[bar]).join(''));

/** One large button that counts, drawn as the tasbih the person chose. */
@Component({
  selector: 'app-tasbih-counter',
  imports: [DecimalPipe, Translate],
  templateUrl: './tasbih-counter.html',
  styleUrl: './tasbih-counter.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class TasbihCounter {
  readonly count = input.required<number>();
  /** Without a target, the count goes on in rounds of 33. */
  readonly target = input<number | null>(null);
  readonly disabled = input(false);
  readonly counted = output<void>();

  protected readonly model = inject(TasbihOptions).model;
  protected readonly unlit = DIGITS[8];
  protected readonly round = computed(() => Math.max(1, Math.ceil(this.count() / ROUND)));

  /** Share of the ring that is done, from 0 to 100. */
  protected readonly turn = computed(() => {
    const target = this.target();
    if (target) return Math.min(1, this.count() / target) * 100;
    return this.count() === 0 ? 0 : (((this.count() - 1) % ROUND) + 1) * (100 / ROUND);
  });

  protected readonly digits = computed(() => {
    const digits = [...String(this.count())];
    return digits.map((digit, index) => ({
      path: DIGITS[+digit],
      x: 60 + (index - digits.length / 2) * 8.8,
    }));
  });

  /** A fixed set of beads: each keeps its element, so that it slides to its next place. */
  protected readonly beads = computed(() => {
    const said = this.count();
    const target = this.target() ?? Infinity;
    const first = said - AROUND;
    return Array.from({ length: POOL }, (_, slot) => {
      const bead = first + ((((slot - first) % POOL) + POOL) % POOL);
      const along = bead < said ? (bead - said + 1) * PITCH - GAP : (bead - said) * PITCH + GAP;
      const angle = along / ARC.radius;
      const x = ARC.x + ARC.radius * Math.sin(angle);
      const y = ARC.y + ARC.radius * Math.cos(angle);
      return {
        said: bead < said,
        hidden: bead < 0 || bead >= target,
        // The outermost beads are off screen and jump from one end to the other.
        still: bead === first || bead === first + POOL - 1,
        move: `translate(${x.toFixed(1)}px, ${y.toFixed(1)}px)`,
      };
    });
  });

  /** Holding a key down must not count. */
  protected preventRepeat(event: KeyboardEvent): void {
    if (event.repeat && (event.key === 'Enter' || event.key === ' ')) event.preventDefault();
  }
}
