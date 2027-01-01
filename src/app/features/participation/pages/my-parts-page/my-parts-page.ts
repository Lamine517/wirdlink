import { Translate } from '../../../../shared/pipes/translate';
import { RequestState } from '../../../../shared/components/request-state/request-state';
import { TasbihStore } from '../../../tasbih/data-access/tasbih-store';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { toSignal } from '@angular/core/rxjs-interop';
import { Icon } from '../../../../shared/components/icon/icon';
import {
  PartGroup,
  PartPeriodFilter,
  PartStateFilter,
  groupParts,
  groupState,
  lastPartDay,
  matchesPartPeriod,
  matchesPartSearch,
  sortByState,
} from '../../data-access/part-groups';
import { dakarToday } from '../../../../core/wird-cycle';

import { EmptyState } from '../../../../shared/components/empty-state/empty-state';
import { BottomSheet } from '../../../../shared/components/bottom-sheet/bottom-sheet';
import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { NetworkStatus } from '../../../../core/services/network-status';
import { Router, RouterLink } from '@angular/router';
import { Part, WirdStore } from '../../../../core/wird-store';
import { PartCard } from '../../components/part-card/part-card';
import { FilterChip, FilterChips } from '../../../../shared/components/filter-chips/filter-chips';

/** Searching only helps once the list is long. */
const SEARCH_FROM = 7;

@Component({
  selector: 'app-my-parts-page',
  imports: [
    Translate,
    RequestState,
    EmptyState,
    PartCard,
    ReactiveFormsModule,
    Icon,
    BottomSheet,
    FilterChips,
    RouterLink,
  ],
  templateUrl: './my-parts-page.html',
  styleUrl: './my-parts-page.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class MyPartsPage {
  protected readonly store = inject(WirdStore);
  private readonly router = inject(Router);
  protected readonly network = inject(NetworkStatus);
  protected readonly counter = inject(TasbihStore);
  protected readonly message = signal('');
  protected readonly search = new FormControl('', { nonNullable: true });
  private readonly query = toSignal(this.search.valueChanges, { initialValue: '' });
  protected readonly state = signal<PartStateFilter>('all');
  protected readonly stateOptions: { value: PartStateFilter; label: string }[] = [
    { value: 'all', label: 'Toutes' },
    { value: 'taken', label: 'À lire' },
    { value: 'progress', label: 'En cours' },
    { value: 'done', label: 'Fini' },
  ];
  protected readonly period = signal<PartPeriodFilter>('all');
  protected readonly periodOptions: { value: PartPeriodFilter; label: string }[] = [
    { value: 'all', label: 'Toutes' },
    { value: 'today', label: 'Aujourd’hui' },
    { value: 'week', label: 'Cette semaine' },
    { value: 'month', label: 'Ce mois-ci' },
  ];
  private readonly today = dakarToday();
  protected readonly filtered = computed(() => this.state() !== 'all' || this.period() !== 'all');
  protected readonly chips = computed<FilterChip[]>(() => [
    ...this.stateOptions
      .filter((option) => option.value !== 'all' && option.value === this.state())
      .map((option) => ({ id: 'state', label: option.label })),
    ...this.periodOptions
      .filter((option) => option.value !== 'all' && option.value === this.period())
      .map((option) => ({ id: 'period', label: option.label })),
  ]);

  protected removeFilter(id: string): void {
    if (id === 'state') this.state.set('all');
    else this.period.set('all');
  }
  protected readonly groups = computed(() => groupParts(this.store.wirds(), this.store.parts()));
  protected readonly visibleGroups = computed(() => {
    const progress = this.counter.progress();
    return this.groups().filter(
      (group) =>
        matchesPartSearch(group, this.query()) &&
        matchesPartPeriod(group, this.period(), this.today) &&
        (this.state() === 'all' ||
          (this.state() === 'done'
            ? group.finished.length > 0
            : groupState(group, progress) === this.state())),
    );
  });
  protected readonly searchable = computed(() => this.groups().length >= SEARCH_FROM);
  private readonly recent = computed(() =>
    [...this.visibleGroups()].sort((a, b) =>
      (lastPartDay(b) ?? '').localeCompare(lastPartDay(a) ?? ''),
    ),
  );
  protected readonly pending = computed(() =>
    this.state() === 'done'
      ? []
      : sortByState(
          this.recent().filter((group) => group.pending.length > 0),
          this.counter.progress(),
        ),
  );
  protected readonly done = computed(() =>
    this.state() === 'all' || this.state() === 'done'
      ? this.recent().filter((group) => group.finished.length > 0)
      : [],
  );

  protected clearFilters(): void {
    this.search.setValue('');
    this.state.set('all');
    this.period.set('all');
  }

  protected readonly finishing = signal(false);
  constructor() {
    void this.store.refresh();
  }

  protected async finish(part: Part): Promise<void> {
    if (this.finishing()) return;
    if (!navigator.onLine) {
      this.message.set('Il faut Internet pour dire que vous avez fini.');
      return;
    }
    this.finishing.set(true);
    try {
      if (await this.store.finishPart(part.id)) {
        this.counter.forget(part.id);
        await this.router.navigate(['/merci', part.wirdId]);
      }
    } catch {
      this.message.set('Ce n’est pas encore enregistré. Réessayez.');
    } finally {
      this.finishing.set(false);
    }
  }
}
