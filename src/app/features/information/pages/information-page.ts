import { Translate } from '../../../shared/pipes/translate';
import { BackButton } from '../../../shared/components/back-button/back-button';
import { ChangeDetectionStrategy, Component, computed, inject } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { toSignal } from '@angular/core/rxjs-interop';
import { Icon, IconName } from '../../../shared/components/icon/icon';
import { AppConfig, localizedText, paragraphs } from '../../../core/config/app-config';
import { I18nService } from '../../../core/services/i18n';

interface InformationContent {
  title: string;
  paragraphs: string[];
  /** One icon per paragraph, for people who read little. */
  icons?: IconName[];
  /** Section the team can rewrite from the back office. */
  editable?: 'help' | 'conditions';
}

@Component({
  selector: 'app-information-page',
  imports: [BackButton, Icon, Translate],
  template: `<app-back-button />
    <h1>{{ content().title | t }}</h1>
    @if (written().length) {
      @for (paragraph of written(); track $index) {
        <p>{{ paragraph }}</p>
      }
    } @else {
      @for (paragraph of content().paragraphs; track $index) {
        @if (content().icons?.[$index]; as icon) {
          <p class="guide">
            <span class="guide__icon"><app-icon [name]="icon" [size]="26" /></span>
            <span>{{ paragraph | t }}</span>
          </p>
        } @else {
          <p>{{ paragraph | t }}</p>
        }
      }
    }`,
  styles: `
    .guide {
      display: grid;
      grid-template-columns: 52px minmax(0, 1fr);
      align-items: center;
      gap: var(--space-16);
      margin: 0;
      padding: var(--space-16) 0;
    }
    .guide + .guide {
      border-top: 1px solid var(--color-bg-muted);
    }
    .guide__icon {
      display: grid;
      place-items: center;
      width: 52px;
      height: 52px;
      border-radius: 50%;
      background: var(--color-bg-muted);
      color: var(--color-primary);
    }
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class InformationPage {
  private readonly route = inject(ActivatedRoute);
  private readonly config = inject(AppConfig);
  private readonly i18n = inject(I18nService);
  private readonly data = toSignal(this.route.data, { initialValue: this.route.snapshot.data });
  protected readonly content = computed(() => this.data() as InformationContent);
  protected readonly written = computed(() => {
    const section = this.content().editable;
    return section
      ? paragraphs(localizedText(this.config.texts()[section], this.i18n.locale()))
      : [];
  });
}
