import { ChangeDetectionStrategy, Component, computed, inject, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Part } from '../../../../core/wird-store';
import { TasbihOptions } from '../../../tasbih/data-access/tasbih-options';
import { Icon } from '../../../../shared/components/icon/icon';
import { Translate } from '../../../../shared/pipes/translate';

const BEADS = 20;

/** The share to carry on with, one tap away from its counter. */
@Component({
  selector: 'app-resume-part',
  imports: [Icon, RouterLink, Translate],
  templateUrl: './resume-part.html',
  styleUrl: './resume-part.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ResumePart {
  readonly part = input.required<Part>();
  readonly title = input.required<string>();
  readonly count = input.required<number>();
  protected readonly own = inject(TasbihOptions).own;
  protected readonly beads = computed(() => {
    const said = Math.floor((this.count() / this.part().quantity) * BEADS);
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
