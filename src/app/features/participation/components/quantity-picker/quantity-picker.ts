import { DecimalPipe } from '@angular/common';
import { I18nService } from '../../../../core/services/i18n';
import { inject } from '@angular/core';
import { Translate } from '../../../../shared/pipes/translate';
import { Icon } from '../../../../shared/components/icon/icon';
import { suggestQuantities } from './quantity-suggestions';
import {
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  Injector,
  afterNextRender,
  computed,
  effect,
  input,
  signal,
  viewChild,
} from '@angular/core';
import { FormControl, ReactiveFormsModule } from '@angular/forms';

@Component({
  selector: 'app-quantity-picker',
  imports: [DecimalPipe, Translate, Icon, ReactiveFormsModule],
  templateUrl: './quantity-picker.html',
  styleUrl: './quantity-picker.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class QuantityPicker {
  private readonly i18n = inject(I18nService);
  private readonly injector = inject(Injector);
  private readonly field = viewChild<ElementRef<HTMLInputElement>>('field');
  readonly control = input.required<FormControl<number | null>>();
  readonly target = input.required<number>();
  protected readonly suggestions = computed(() => suggestQuantities(this.target(), this.maximum()));
  readonly maximum = input.required<number>();

  protected readonly currentValue = signal<number | null>(null);
  protected readonly other = signal(false);
  /** The field opens on request, or when the current number is not one of the choices. */
  protected readonly showsField = computed(() => {
    const value = this.currentValue();
    return (
      this.other() ||
      (value !== null && value !== this.maximum() && !this.suggestions().includes(value))
    );
  });
  protected readonly hasInteracted = signal(false);
  protected readonly validationMessage = computed(() => {
    if (!this.hasInteracted()) return '';
    const value = this.currentValue();
    if (value === null || !Number.isSafeInteger(value) || value < 1) {
      return 'Écrivez un nombre, 1 ou plus.';
    }
    if (value > this.maximum()) {
      return this.i18n.translate('Il ne reste que {count}. Écrivez un nombre plus petit.', {
        count: this.maximum(),
      });
    }
    return '';
  });

  constructor() {
    effect((onCleanup) => {
      const control = this.control();
      this.currentValue.set(control.value);
      const subscription = control.valueChanges.subscribe((value) => {
        this.currentValue.set(value);
        this.hasInteracted.set(true);
      });
      onCleanup(() => subscription.unsubscribe());
    });
  }

  protected choose(value: number): void {
    this.other.set(false);
    this.control().setValue(value);
  }

  protected chooseOther(): void {
    this.other.set(true);
    afterNextRender(() => this.field()?.nativeElement.select(), { injector: this.injector });
  }

  protected adjust(amount: number): void {
    this.other.set(true);
    this.control().setValue(
      Math.min(this.maximum(), Math.max(1, (this.control().value ?? 0) + amount)),
    );
  }
}
