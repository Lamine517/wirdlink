import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { Icon, IconName } from '../../../../shared/components/icon/icon';

/** An optional part of the form: folded, with its current value always readable. */
@Component({
  selector: 'app-draft-option',
  imports: [Icon],
  template: `
    <details class="option">
      <summary>
        <app-icon [name]="icon()" [size]="26" />
        <span class="option__text">
          <strong>{{ label() }}</strong>
          <span class="option__value" dir="auto">{{ value() }}</span>
        </span>
        <app-icon class="option__caret" name="next" [size]="20" />
      </summary>
      <div class="option__content"><ng-content /></div>
    </details>
  `,
  styleUrl: './draft-option.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class DraftOption {
  readonly icon = input.required<IconName>();
  readonly label = input.required<string>();
  readonly value = input.required<string>();
}
