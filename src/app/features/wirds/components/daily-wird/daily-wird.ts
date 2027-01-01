import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Wird } from '../../../../core/wird-store';
import { Icon } from '../../../../shared/components/icon/icon';
import { Translate } from '../../../../shared/pipes/translate';

const HEADINGS: Record<Wird['recurrence'], string> = {
  'Tous les jours': 'Votre wird du jour',
  'Chaque semaine': 'Votre wird de la semaine',
  'Chaque vendredi': 'Votre wird du vendredi',
  'Une fois': 'Votre wird du jour',
};

/** The wird the person usually joins and has not done yet in this cycle. */
@Component({
  selector: 'app-daily-wird',
  imports: [Icon, RouterLink, Translate],
  templateUrl: './daily-wird.html',
  styleUrl: '../resume-part/resume-part.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class DailyWird {
  readonly wird = input.required<Wird>();
  readonly usual = input.required<number>();
  protected readonly heading = computed(() => HEADINGS[this.wird().recurrence]);
}
