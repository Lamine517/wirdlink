import { Translate } from '../../../../shared/pipes/translate';
import { signal } from '@angular/core';
import { WIRD_REPOSITORY } from '../../../../core/services/wird-repository';
import { AuthFlow } from '../../../auth/data-access/auth-flow';
import { AppConfig } from '../../../../core/config/app-config';
import { DecimalPipe, NgTemplateOutlet } from '@angular/common';
import {
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  computed,
  inject,
  viewChild,
  viewChildren,
} from '@angular/core';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { takeUntilDestroyed, toSignal } from '@angular/core/rxjs-interop';
import {
  CreationDraftStore,
  MAX_WIRD_TARGET,
  Recurrence,
  Visibility,
  todayDate,
} from '../../data-access/creation-draft';
import { DraftOption } from '../../components/draft-option/draft-option';
import { PublishDraft } from '../../components/publish-draft/publish-draft';
import { Icon, IconName } from '../../../../shared/components/icon/icon';
import { I18nService } from '../../../../core/services/i18n';
import { addDays, displayDay } from '../../../../core/wird-cycle';
import { DraftMedia } from '../../components/draft-media/draft-media';

export interface TitleSuggestion {
  title: string;
  target: number | null;
}

export function normalizeTitle(value: string): string {
  return value.normalize('NFD').replace(/\p{M}/gu, '').toLocaleLowerCase('fr');
}

export function filterTitleSuggestions(
  suggestions: readonly TitleSuggestion[],
  query: string,
  limit = 6,
): TitleSuggestion[] {
  const needle = normalizeTitle(query.trim());
  return suggestions
    .filter((item) => {
      const title = normalizeTitle(item.title);
      return title.includes(needle) && title !== needle;
    })
    .slice(0, limit);
}

@Component({
  selector: 'app-content-page',
  imports: [
    NgTemplateOutlet,
    Translate,
    ReactiveFormsModule,
    RouterLink,
    Icon,
    DraftOption,
    DraftMedia,
    PublishDraft,
    DecimalPipe,
  ],
  templateUrl: './content-page.html',
  styleUrl: './content-page.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ContentPage {
  protected readonly store = inject(CreationDraftStore);
  protected readonly targetMaximum = MAX_WIRD_TARGET;
  private readonly i18n = inject(I18nService);
  private readonly config = inject(AppConfig);
  protected readonly features = this.config.features;
  private readonly media = viewChildren(DraftMedia);
  protected readonly recording = computed(() => this.media().some((item) => item.recording()));
  protected readonly lastMedia = signal<'image' | 'audio' | null>(null);
  protected readonly today = todayDate();
  /** « Chaque semaine » stays valid for drafts already started; Friday is the weekly choice. */
  protected readonly recurrences: Recurrence[] = [
    'Une fois',
    'Tous les jours',
    ...(this.store.draft().recurrence === 'Chaque semaine' ? (['Chaque semaine'] as const) : []),
    'Chaque vendredi',
  ];
  protected readonly visibilityOptions: { value: Visibility; title: string; icon: IconName }[] = [
    { value: 'public', title: 'Tout le monde', icon: 'users' },
    { value: 'private', title: 'Avec un code', icon: 'lock' },
  ];
  /** A model brings its text: it is shown right under the name, not among the extras. */
  protected readonly prefilled = this.store.draft().description.trim() !== '';
  protected readonly form = new FormGroup({
    title: new FormControl(this.store.draft().title, {
      nonNullable: true,
      validators: [Validators.required, Validators.maxLength(100)],
    }),
    description: new FormControl(this.store.draft().description, {
      nonNullable: true,
      validators: [Validators.maxLength(1000)],
    }),
    instructions: new FormControl(this.store.draft().instructions ?? '', {
      nonNullable: true,
      validators: [Validators.maxLength(1000)],
    }),
    target: new FormControl<number | null>(this.store.draft().target, [
      Validators.required,
      Validators.min(1),
      Validators.max(MAX_WIRD_TARGET),
    ]),
    recurrence: new FormControl<Recurrence>(this.store.draft().recurrence, { nonNullable: true }),
    startDate: new FormControl(this.store.draft().startDate, { nonNullable: true }),
    endDate: new FormControl(this.store.draft().endDate, { nonNullable: true }),
    visibility: new FormControl<Visibility>(this.store.draft().visibility, { nonNullable: true }),
  });
  private readonly value = toSignal(this.form.valueChanges, {
    initialValue: this.form.getRawValue(),
  });
  protected readonly textValue = computed(() => {
    const draft = this.store.draft();
    return (draft.description.trim() || (draft.instructions ?? '').trim()).split('\n')[0];
  });
  protected readonly datesValue = computed(() => {
    const { startDate, endDate } = this.store.draft();
    const day = (value: string) =>
      /^\d{4}-\d{2}-\d{2}$/.test(value) ? displayDay(value, this.i18n.locale()) : '…';
    if (endDate)
      return this.i18n.translate('{start} → {end}', { start: day(startDate), end: day(endDate) });
    return startDate === this.today
      ? this.i18n.translate('Dès aujourd’hui')
      : this.i18n.translate('À partir du {day}', { day: day(startDate) });
  });
  /** The calendar only shows up for a person who asks for another day. */
  protected readonly startsLater = signal(this.store.draft().startDate !== this.today);
  protected readonly hasEnd = signal(this.store.draft().endDate !== '');
  protected readonly targetInvalid = computed(() => {
    const value = this.value().target;
    return (
      value !== null &&
      value !== undefined &&
      (!Number.isSafeInteger(value) || value < 1 || value > MAX_WIRD_TARGET)
    );
  });
  private readonly previousTitles = signal<string[]>([]);
  protected readonly suggestionsOpen = signal(false);
  protected readonly activeIndex = signal(-1);
  private readonly templates = this.config.templates;
  private readonly templateTargets = computed(
    () => new Set(this.templates().map((item) => item.target)),
  );
  protected readonly catalog = computed<TitleSuggestion[]>(() => {
    const templates = this.templates().map((item) => ({
      title: item.title,
      target: item.target,
    }));
    const known = new Set(templates.map((item) => normalizeTitle(item.title)));
    const previous = this.previousTitles()
      .filter((title) => title.trim() && !known.has(normalizeTitle(title)))
      .map((title) => ({ title, target: null }));
    return [...templates, ...previous];
  });
  protected readonly visibleSuggestions = computed(() =>
    filterTitleSuggestions(this.catalog(), this.value().title ?? ''),
  );
  protected readonly activeSuggestionId = computed(() => {
    const index = this.activeIndex();
    return index >= 0 ? `wird-title-option-${index}` : null;
  });
  private readonly titleField = viewChild<ElementRef<HTMLElement>>('titleField');
  private readonly repository = inject(WIRD_REPOSITORY, { optional: true });
  private readonly auth = inject(AuthFlow);
  constructor() {
    void this.auth.ready.then(async () => {
      const id = this.auth.session()?.id;
      if (!id || !this.repository) return;
      try {
        const titles = await this.repository.titles();
        if (id === this.auth.session()?.id) this.previousTitles.set([...new Set(titles)]);
      } catch {
        /* Suggestions never block writing a title. */
      }
    });
    this.form.valueChanges.pipe(takeUntilDestroyed()).subscribe(() => {
      const { title, description, instructions, target, ...schedule } = this.form.getRawValue();
      this.store.updateContent({ title, description, instructions, target });
      this.store.updateSchedule(schedule);
    });
  }
  protected openSuggestions(): void {
    this.suggestionsOpen.set(true);
    this.activeIndex.set(-1);
    queueMicrotask(() =>
      this.titleField()?.nativeElement.scrollIntoView({ block: 'nearest', inline: 'nearest' }),
    );
  }

  protected closeSuggestions(): void {
    this.suggestionsOpen.set(false);
    this.activeIndex.set(-1);
  }

  protected onTitleInput(): void {
    this.suggestionsOpen.set(true);
    this.activeIndex.set(-1);
  }

  protected onTitleKeydown(event: KeyboardEvent): void {
    const items = this.visibleSuggestions();
    if (!this.suggestionsOpen() || items.length === 0) return;
    if (event.key === 'ArrowDown') {
      event.preventDefault();
      this.activeIndex.update((index) => (index + 1) % items.length);
    } else if (event.key === 'ArrowUp') {
      event.preventDefault();
      this.activeIndex.update((index) => (index <= 0 ? items.length - 1 : index - 1));
    } else if (event.key === 'Escape') {
      this.closeSuggestions();
    } else if (event.key === 'Enter' && this.activeIndex() >= 0) {
      event.preventDefault();
      this.selectSuggestion(items[this.activeIndex()]);
    }
  }

  protected selectSuggestion(item: TitleSuggestion): void {
    this.form.controls.title.setValue(item.title);
    const current = this.form.controls.target.value;
    if (item.target !== null && (current === null || this.templateTargets().has(current))) {
      this.form.controls.target.setValue(item.target);
    }
    this.closeSuggestions();
  }

  protected rhythmHint(): string {
    switch (this.value().recurrence) {
      case 'Tous les jours':
        return 'On recommence à zéro chaque jour.';
      case 'Chaque semaine':
        return 'On recommence à zéro chaque semaine. WirdLink le rappelle la veille.';
      case 'Chaque vendredi':
        return 'On recommence à zéro chaque vendredi. WirdLink le rappelle la veille.';
      default:
        return 'On lit le total une seule fois.';
    }
  }

  protected chooseStart(later: boolean): void {
    if (!later) this.startToday();
    else if (!this.startsLater()) {
      this.startsLater.set(true);
      this.form.controls.startDate.setValue(addDays(this.today, 1));
    }
  }

  /** A date is already there, a week later: it can be read, then changed. */
  protected chooseEnd(end: boolean): void {
    if (end === this.hasEnd()) return;
    this.hasEnd.set(end);
    const start = this.form.controls.startDate.value || this.today;
    this.form.controls.endDate.setValue(end ? addDays(start, 7) : '');
  }

  protected startToday(): void {
    this.startsLater.set(false);
    const startDate = todayDate();
    const endDate = this.form.controls.endDate.value;
    const outdated = endDate !== '' && endDate < startDate;
    if (outdated) this.hasEnd.set(false);
    this.form.patchValue({ startDate, endDate: outdated ? '' : endDate });
  }

  protected selectMedia(event: { kind: 'image' | 'audio'; file: File }): void {
    this.lastMedia.set(event.kind);
    this.store.setMedia(event.kind, event.file);
  }
}
