import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { BottomSheet } from '../../../../shared/components/bottom-sheet/bottom-sheet';
import { Icon } from '../../../../shared/components/icon/icon';
import { Translate } from '../../../../shared/pipes/translate';
import { TasbihCounter } from '../../components/tasbih-counter/tasbih-counter';
import { TasbihOptionsPanel } from '../../components/tasbih-options/tasbih-options-panel';
import { GoalSound } from '../../data-access/goal-sound';
import { HapticFeedback } from '../../data-access/haptic-feedback';
import { keepScreenAwake } from '../../data-access/screen-wake';
import { ROUND, TasbihOptions } from '../../data-access/tasbih-options';
import { TasbihStore } from '../../data-access/tasbih-store';

/** A tasbih without a wird: open it and count. */
@Component({
  selector: 'app-free-tasbih-page',
  imports: [BottomSheet, Icon, TasbihCounter, TasbihOptionsPanel, Translate],
  templateUrl: './free-tasbih-page.html',
  styleUrl: '../tasbih-page/tasbih-page.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class FreeTasbihPage {
  protected readonly options = inject(TasbihOptions);
  private readonly preferences = inject(TasbihStore).haptics;
  private readonly vibration = inject(HapticFeedback);
  private readonly sound = inject(GoalSound);

  constructor() {
    keepScreenAwake();
  }

  protected increment(): void {
    this.options.addFree();
    const endOfRound = this.options.free() % ROUND === 0;
    if (endOfRound) this.sound.play();
    if (endOfRound && this.preferences().atGoal) this.vibration.goal();
    else if (this.preferences().onTap) this.vibration.tap();
  }
}
