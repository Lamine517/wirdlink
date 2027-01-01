import { ChangeDetectionStrategy, Component, inject, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Part } from '../../../../core/wird-store';
import { TasbihOptions } from '../../../tasbih/data-access/tasbih-options';
import { BeadRing } from '../../../../shared/components/bead-ring/bead-ring';
import { Icon } from '../../../../shared/components/icon/icon';
import { Translate } from '../../../../shared/pipes/translate';

/** The share to carry on with, one tap away from its counter. */
@Component({
  selector: 'app-resume-part',
  imports: [BeadRing, Icon, RouterLink, Translate],
  templateUrl: './resume-part.html',
  styleUrl: './resume-part.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ResumePart {
  readonly part = input.required<Part>();
  readonly title = input.required<string>();
  readonly count = input.required<number>();
  protected readonly own = inject(TasbihOptions).own;
}
