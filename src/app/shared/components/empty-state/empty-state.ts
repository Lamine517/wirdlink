import { Translate } from '../../pipes/translate';
import { ChangeDetectionStrategy, Component, input, output } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Icon, IconName } from '../icon/icon';

/** Same string of beads as the logo, closed by the two beads above the tassel. */
const BEADS = Array.from({ length: 16 }, (_, index) => {
  const angle = Math.PI / 2 + ((index + 0.5) * 2 * Math.PI) / 16;
  return { x: 80 + 62 * Math.cos(angle), y: 74 + 62 * Math.sin(angle), gold: index > 9 };
});

@Component({
  selector: 'app-empty-state',
  imports: [Translate, RouterLink, Icon],
  templateUrl: './empty-state.html',
  styleUrl: './empty-state.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class EmptyState {
  protected readonly beads = BEADS;
  readonly title = input.required<string>();
  readonly description = input.required<string>();
  readonly icon = input('assets/icons/empty-hand.svg');
  readonly actionLabel = input('');
  readonly actionIcon = input<IconName>();
  readonly actionLink = input<string>();
  readonly actionRequested = output<void>();
}
