import { AppConfig, localizedText } from '../../../../core/config/app-config';
import { I18nService } from '../../../../core/services/i18n';
import { Translate } from '../../../../shared/pipes/translate';
import { RequestState } from '../../../../shared/components/request-state/request-state';
import { WirdAccess } from '../../../access/data-access/wird-access';
import { AuthFlow } from '../../../auth/data-access/auth-flow';
import { UserAvatar } from '../../../../shared/components/user-avatar/user-avatar';
import { InstallApp } from '../../../../shared/components/install-app/install-app';
import { RouterLink } from '@angular/router';
import { EmptyState } from '../../../../shared/components/empty-state/empty-state';
import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { Wird, WirdStore } from '../../../../core/wird-store';
import { dakarToday, wirdPhase } from '../../../../core/wird-cycle';
import { Icon } from '../../../../shared/components/icon/icon';
import { DailyWird } from '../../components/daily-wird/daily-wird';
import { awaitsMe, pickDailyWird, usualQuantity } from '../../data-access/daily-wird';
import { ResumePart } from '../../components/resume-part/resume-part';
import { TasbihStore } from '../../../tasbih/data-access/tasbih-store';
import { WirdCard } from '../../components/wird-card/wird-card';
import {
  VisibilityFilter,
  RecurrenceFilter,
  WirdFilters,
} from '../../components/wird-filters/wird-filters';

@Component({
  selector: 'app-home-page',
  imports: [
    Translate,
    RequestState,
    RouterLink,
    EmptyState,
    WirdCard,
    ResumePart,
    DailyWird,
    WirdFilters,
    Icon,
    UserAvatar,
    InstallApp,
  ],
  templateUrl: './home-page.html',
  styleUrl: './home-page.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { '(document:visibilitychange)': 'today.set(now())' },
})
export class HomePage {
  protected readonly auth = inject(AuthFlow);
  protected readonly store = inject(WirdStore);
  private readonly config = inject(AppConfig);
  private readonly i18n = inject(I18nService);
  protected readonly announcement = computed(() => {
    const announcement = this.config.texts().announcement;
    return announcement.active ? localizedText(announcement, this.i18n.locale()) : '';
  });
  private readonly access = inject(WirdAccess);
  private readonly counter = inject(TasbihStore);
  /** A share already being counted comes first, then the latest one taken. */
  protected readonly resume = computed(() => {
    if (!this.config.features().tasbih) return null;
    const open = this.store.activeParts().flatMap((part) => {
      const wird = this.store.wirds().find((item) => item.id === part.wirdId);
      return wird && this.access.canRead(wird.id)
        ? [{ part, title: wird.title, count: this.counter.count(part.id) }]
        : [];
    });
    return open.find((item) => item.count > 0) ?? open[0] ?? null;
  });
  protected readonly visibility = signal<VisibilityFilter>('all');
  protected readonly recurrence = signal<RecurrenceFilter>('all');
  private readonly finishedToggled = signal<boolean | null>(null);
  protected readonly showFinished = computed(
    () => this.finishedToggled() ?? this.visibleWirds().length === 0,
  );
  protected readonly now = dakarToday;
  /** Read again when the app comes back to the front, maybe on another day. */
  protected readonly today = signal(dakarToday());
  protected readonly filtered = computed(
    () => this.recurrence() !== 'all' || this.visibility() !== 'all',
  );
  private readonly matchesRhythm = (wird: Wird) => {
    const rhythm = this.recurrence();
    return (
      rhythm === 'all' ||
      wird.recurrence === rhythm ||
      (rhythm === 'Chaque semaine' && wird.recurrence === 'Chaque vendredi')
    );
  };
  private readonly matchingWirds = computed(() =>
    this.store
      .wirds()
      .filter(
        (wird) =>
          this.access.canRead(wird.id) &&
          this.matchesRhythm(wird) &&
          (this.visibility() === 'all' || wird.visibility === this.visibility()),
      ),
  );
  private readonly closed = (wird: Wird) =>
    wirdPhase(wird, this.store.completed(wird.id), this.today()).kind === 'closed';
  protected readonly visibleWirds = computed(() =>
    this.matchingWirds().filter((wird) => !this.closed(wird)),
  );
  private readonly followedIds = computed(
    () => new Set(this.store.parts().map((part) => part.wirdId)),
  );
  private readonly follows = (wird: Wird) =>
    wird.isOwner === true || wird.visibility === 'private' || this.followedIds().has(wird.id);
  private readonly awaits = (wird: Wird) =>
    awaitsMe(
      wird,
      this.store.parts(),
      this.store.available(wird.id),
      this.store.completed(wird.id),
      this.today(),
    );
  /** What still waits for the person comes before what is already done. */
  protected readonly followedWirds = computed(() => {
    const followed = this.visibleWirds().filter(this.follows);
    return [...followed.filter(this.awaits), ...followed.filter((wird) => !this.awaits(wird))];
  });
  protected readonly daily = computed(() => {
    const readable = this.store.wirds().filter((wird) => this.access.canRead(wird.id));
    const parts = this.store.parts();
    const wird = pickDailyWird(readable.filter(this.awaits), parts, this.today());
    if (!wird || this.store.activeParts().length) return null;
    return { wird, usual: usualQuantity(wird.id, parts) ?? 0 };
  });
  protected readonly otherWirds = computed(() =>
    this.visibleWirds().filter((wird) => !this.follows(wird)),
  );
  protected readonly finishedWirds = computed(() =>
    this.matchingWirds().filter((wird) => this.closed(wird)),
  );

  constructor() {
    void this.store.refresh();
  }

  protected toggleFinished(): void {
    this.finishedToggled.set(!this.showFinished());
  }

  protected resetFilters(): void {
    this.visibility.set('all');
    this.recurrence.set('all');
  }
}
