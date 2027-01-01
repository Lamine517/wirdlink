import { ChangeDetectionStrategy, Component, inject, output } from '@angular/core';
import { Icon } from '../../../../shared/components/icon/icon';
import { Translate } from '../../../../shared/pipes/translate';
import { GoalSound } from '../../data-access/goal-sound';
import { HapticFeedback } from '../../data-access/haptic-feedback';
import { TasbihModel, TasbihOptions } from '../../data-access/tasbih-options';
import { HapticPreferences, TasbihStore } from '../../data-access/tasbih-store';

/** Content of the « Mon tasbih » sheet: the three models, then sound and vibration. */
@Component({
  selector: 'app-tasbih-options-panel',
  imports: [Icon, Translate],
  templateUrl: './tasbih-options-panel.html',
  styleUrl: './tasbih-options-panel.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class TasbihOptionsPanel {
  protected readonly options = inject(TasbihOptions);
  protected readonly counter = inject(TasbihStore);
  protected readonly vibration = inject(HapticFeedback);
  private readonly goalSound = inject(GoalSound);
  readonly modelChosen = output<void>();
  protected readonly models: readonly { id: TasbihModel; name: string }[] = [
    { id: 'beads', name: 'Perles' },
    { id: 'round', name: 'Rond' },
    { id: 'device', name: 'Compteur' },
  ];

  protected choose(model: TasbihModel): void {
    this.options.setModel(model);
    this.modelChosen.emit();
  }

  protected changeSound(event: Event): void {
    if (!(event.target instanceof HTMLInputElement)) return;
    this.options.setSound(event.target.checked);
    this.goalSound.play();
  }

  protected changeVibration(key: keyof HapticPreferences, event: Event): void {
    if (event.target instanceof HTMLInputElement)
      this.counter.setHapticPreference(key, event.target.checked);
  }
}
