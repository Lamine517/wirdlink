import { Translate } from '../../../../shared/pipes/translate';
import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { DecimalPipe } from '@angular/common';
import { ActivatedRoute, Router } from '@angular/router';
import { toSignal } from '@angular/core/rxjs-interop';
import { WirdStore } from '../../../../core/wird-store';
import { NetworkStatus } from '../../../../core/services/network-status';
import { TasbihStore } from '../../data-access/tasbih-store';
import { ROUND, TasbihOptions } from '../../data-access/tasbih-options';
import { GoalSound } from '../../data-access/goal-sound';
import { keepScreenAwake } from '../../data-access/screen-wake';
import { TasbihCounter } from '../../components/tasbih-counter/tasbih-counter';
import { TasbihOptionsPanel } from '../../components/tasbih-options/tasbih-options-panel';
import { HapticFeedback } from '../../data-access/haptic-feedback';
import { WirdAccess } from '../../../access/data-access/wird-access';
import { BackButton } from '../../../../shared/components/back-button/back-button';
import { BottomSheet } from '../../../../shared/components/bottom-sheet/bottom-sheet';
import { EmptyState } from '../../../../shared/components/empty-state/empty-state';
import { Icon } from '../../../../shared/components/icon/icon';

/** Beads laid on the curve M0 14 Q60 62 120 14, with a gap where the thumb passes. */
const PREVIEW_BEADS = [0.08, 0.22, 0.36, 0.64, 0.78, 0.92].map((t) => ({
  x: 120 * t,
  y: 14 + 96 * t * (1 - t),
  said: t < 0.5,
}));

@Component({
  selector: 'app-tasbih-page',
  imports: [
    DecimalPipe,
    Translate,
    BackButton,
    BottomSheet,
    EmptyState,
    Icon,
    TasbihCounter,
    TasbihOptionsPanel,
  ],
  templateUrl: './tasbih-page.html',
  styleUrl: './tasbih-page.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class TasbihPage {
  private readonly store = inject(WirdStore);
  private readonly access = inject(WirdAccess);
  private readonly router = inject(Router);
  private readonly route = inject(ActivatedRoute);
  private readonly params = toSignal(this.route.paramMap, {
    initialValue: this.route.snapshot.paramMap,
  });
  protected readonly counter = inject(TasbihStore);
  protected readonly options = inject(TasbihOptions);
  private readonly vibration = inject(HapticFeedback);
  private readonly sound = inject(GoalSound);
  protected readonly network = inject(NetworkStatus);
  protected readonly part = computed(() =>
    this.store.parts().find((part) => part.id === this.params().get('id')),
  );
  protected readonly wird = computed(() =>
    this.store
      .wirds()
      .find((wird) => wird.id === this.part()?.wirdId && this.access.canRead(wird.id)),
  );
  protected readonly count = computed(() => this.counter.count(this.part()?.id ?? ''));
  protected readonly reached = computed(() =>
    Boolean(this.part() && this.count() >= this.part()!.quantity),
  );
  protected readonly round = computed(() => Math.max(1, Math.ceil(this.count() / ROUND)));
  protected readonly rounds = computed(() => Math.ceil((this.part()?.quantity ?? 0) / ROUND));
  protected readonly previewBeads = PREVIEW_BEADS;
  protected readonly confirmReset = signal(false);
  protected readonly finishing = signal(false);
  protected readonly error = signal('');

  constructor() {
    keepScreenAwake(() => !this.options.own());
  }

  protected increment(): void {
    const part = this.part();
    if (!part || !this.wird() || this.finishing()) return;
    if (!this.counter.increment(part.id)) return;
    const atGoal = this.counter.count(part.id) === part.quantity;
    if (atGoal) this.sound.play();
    if (atGoal && this.counter.haptics().atGoal) this.vibration.goal();
    else if (this.counter.haptics().onTap) this.vibration.tap();
  }

  protected undo(): void {
    const part = this.part();
    if (!part || !this.wird() || this.finishing()) return;
    this.counter.undo(part.id);
  }

  protected reset(sheet: BottomSheet): void {
    const part = this.part();
    if (part && this.wird() && !this.finishing()) this.counter.reset(part.id);
    this.confirmReset.set(false);
    sheet.close();
  }

  protected async finish(): Promise<void> {
    const part = this.part();
    // Either the count is complete, or the person read without the counter.
    const ready = this.reached() || this.options.own();
    if (!part || !this.wird() || part.finished || !ready || this.finishing()) return;
    if (!this.network.online() || !navigator.onLine) {
      this.error.set('Il faut Internet pour dire que vous avez fini.');
      return;
    }
    this.finishing.set(true);
    try {
      if (!(await this.store.finishPart(part.id))) {
        this.finishing.set(false);
        return;
      }
    } catch {
      this.finishing.set(false);
      this.error.set('Ce n’est pas encore enregistré. Votre compteur est gardé. Réessayez.');
      return;
    }
    this.counter.forget(part.id);
    void this.router.navigate(['/merci', part.wirdId]).catch(() => {
      this.error.set('Votre part est terminée. Retrouvez-la dans Mes parts.');
    });
  }
}
