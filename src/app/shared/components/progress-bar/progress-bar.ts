import { Translate } from '../../pipes/translate';
import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';

@Component({
  imports: [Translate],
  selector: 'app-progress-bar',
  templateUrl: './progress-bar.html',
  styleUrl: './progress-bar.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ProgressBar {
  readonly completed = input.required<number>();
  readonly target = input.required<number>();
  readonly title = input('');
  protected readonly percent = computed(() =>
    Math.min(100, (this.completed() / Math.max(1, this.target())) * 100),
  );
}
