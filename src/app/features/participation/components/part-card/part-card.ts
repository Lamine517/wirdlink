import { Translate } from '../../../../shared/pipes/translate';
import { ChangeDetectionStrategy, Component, computed, inject, input, output } from '@angular/core';
import { AppConfig } from '../../../../core/config/app-config';
import { RouterLink } from '@angular/router';
import { DecimalPipe } from '@angular/common';
import { Part } from '../../../../core/wird-store';
import { PartGroup, PartState, groupState } from '../../data-access/part-groups';
import { TasbihOptions } from '../../../tasbih/data-access/tasbih-options';
import { Icon } from '../../../../shared/components/icon/icon';

export const PART_STATE_LABELS: Record<PartState, string> = {
  taken: 'À lire',
  progress: 'En cours',
  done: 'Fini',
};

@Component({
  selector: 'app-part-card',
  imports: [Translate, DecimalPipe, Icon, RouterLink],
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
  protected readonly state = computed(() => groupState(this.group(), this.progress()));
  protected readonly stateLabel = computed(() => PART_STATE_LABELS[this.state()]);
}
