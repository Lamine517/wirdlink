import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';

const BEADS = 20;

/** A small tasbih: beads already said are gold, the readings left are in the middle. */
@Component({
  selector: 'app-bead-ring',
  template: `
    <svg viewBox="0 0 100 100" aria-hidden="true">
      @for (bead of beads(); track $index) {
        <circle [class.said]="bead.said" [attr.cx]="bead.x" [attr.cy]="bead.y" r="5" />
      }
      <text x="50" y="50" dy="0.35em" [attr.font-size]="fontSize()">{{ left() }}</text>
    </svg>
  `,
  styleUrl: './bead-ring.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class BeadRing {
  readonly total = input.required<number>();
  readonly count = input.required<number>();
  protected readonly left = computed(() => Math.max(0, this.total() - this.count()));
  // Long numbers stay inside the ring.
  protected readonly fontSize = computed(() => Math.min(27, 108 / String(this.left()).length));
  protected readonly beads = computed(() => {
    const said = Math.floor((this.count() / Math.max(1, this.total())) * BEADS);
    return Array.from({ length: BEADS }, (_, index) => {
      const angle = -Math.PI / 2 + (index * 2 * Math.PI) / BEADS;
      return {
        x: 50 + 42 * Math.cos(angle),
        y: 50 + 42 * Math.sin(angle),
        said: index < said,
      };
    });
  });
}
