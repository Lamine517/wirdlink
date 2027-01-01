import { Injectable, computed, signal } from '@angular/core';

export type TasbihModel = 'beads' | 'round' | 'device';

/** Beads in one turn of a classic prayer string. */
export const ROUND = 33;
const STORAGE_KEY = 'wirdlink.tasbih-options.v1';
const MODELS: readonly TasbihModel[] = ['beads', 'round', 'device'];

/** The chosen tasbih, its sound and the free count; all of it stays on this device. */
@Injectable({ providedIn: 'root' })
export class TasbihOptions {
  private readonly chosenModel = signal<TasbihModel>('beads');
  private readonly soundOn = signal(true);
  private readonly ownOn = signal(false);
  private readonly freeCount = signal(0);
  /** Count before the last restart, so that a mistaken tap can be undone. */
  private readonly previous = signal(0);

  readonly model = this.chosenModel.asReadonly();
  readonly sound = this.soundOn.asReadonly();
  /** The person counts with their own tasbih: WirdLink only keeps the share. */
  readonly own = this.ownOn.asReadonly();
  readonly free = this.freeCount.asReadonly();
  readonly canRestore = computed(() => this.freeCount() === 0 && this.previous() > 0);

  constructor() {
    try {
      const value: unknown = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? 'null');
      if (!value || typeof value !== 'object') return;
      const saved = value as Record<string, unknown>;
      const model = MODELS.find((item) => item === saved['model']);
      if (model) this.chosenModel.set(model);
      if (typeof saved['sound'] === 'boolean') this.soundOn.set(saved['sound']);
      if (typeof saved['own'] === 'boolean') this.ownOn.set(saved['own']);
      const free = saved['free'];
      if (typeof free === 'number' && Number.isSafeInteger(free) && free >= 0)
        this.freeCount.set(free);
    } catch {
      /* Unreadable or blocked storage: the defaults stay usable. */
    }
  }

  setModel(model: TasbihModel): void {
    this.chosenModel.set(model);
    this.persist();
  }

  setSound(on: boolean): void {
    this.soundOn.set(on);
    this.persist();
  }

  setOwn(own: boolean): void {
    this.ownOn.set(own);
    this.persist();
  }

  addFree(): void {
    this.previous.set(0);
    this.freeCount.update((count) => count + 1);
    this.persist();
  }

  undoFree(): void {
    this.freeCount.update((count) => Math.max(0, count - 1));
    this.persist();
  }

  restartFree(): void {
    this.previous.set(this.freeCount());
    this.freeCount.set(0);
    this.persist();
  }

  restoreFree(): void {
    this.freeCount.set(this.previous());
    this.previous.set(0);
    this.persist();
  }

  private persist(): void {
    try {
      localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({
          model: this.model(),
          sound: this.sound(),
          own: this.own(),
          free: this.free(),
        }),
      );
    } catch {
      /* Blocked storage: the choice lasts for this visit. */
    }
  }
}
