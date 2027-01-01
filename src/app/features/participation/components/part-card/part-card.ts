import { Translate } from '../../../../shared/pipes/translate';
import { ChangeDetectionStrategy, Component, computed, inject, input, output } from '@angular/core';
import { AppConfig } from '../../../../core/config/app-config';
import { RouterLink } from '@angular/router';
import { Part } from '../../../../core/wird-store';
import { PartGroup } from '../../data-access/part-groups';
import { TasbihOptions } from '../../../tasbih/data-access/tasbih-options';
import { BeadRing } from '../../../../shared/components/bead-ring/bead-ring';
import { Icon } from '../../../../shared/components/icon/icon';

/** The shares of one wird that are still to read. */
@Component({
  selector: 'app-part-card',
  imports: [Translate, BeadRing, Icon, RouterLink],
  templateUrl: './part-card.html',
  styleUrl: './part-card.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class PartCard {
  readonly group = input.required<PartGroup>();
  readonly disabled = input(false);
  readonly progress = input<ReadonlyMap<string, number>>(new Map());
  readonly finishRequested = output<Part>();
  protected readonly tasbih = computed(() => this.config.features().tasbih);
  private readonly config = inject(AppConfig);
  protected readonly options = inject(TasbihOptions);
}
