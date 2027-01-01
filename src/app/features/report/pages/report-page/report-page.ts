import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute } from '@angular/router';
import { RateLimitError } from '../../../../core/services/frontend-gateway';
import { NetworkStatus } from '../../../../core/services/network-status';
import { WirdStore } from '../../../../core/wird-store';
import { BackButton } from '../../../../shared/components/back-button/back-button';
import { EmptyState } from '../../../../shared/components/empty-state/empty-state';
import { Icon } from '../../../../shared/components/icon/icon';
import { Translate } from '../../../../shared/pipes/translate';
import { ReportApi } from '../../data-access/report-api';
import { REPORT_MESSAGE_MAX, REPORT_REASONS, ReportReason } from '../../data-access/report-reasons';

@Component({
  selector: 'app-report-page',
  imports: [BackButton, EmptyState, Icon, ReactiveFormsModule, Translate],
  templateUrl: './report-page.html',
  styleUrl: './report-page.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ReportPage {
  private readonly api = inject(ReportApi);
  private readonly network = inject(NetworkStatus);
  protected readonly reasons = REPORT_REASONS;
  protected readonly maximum = REPORT_MESSAGE_MAX;
  protected readonly wirdId = inject(ActivatedRoute).snapshot.paramMap.get('id') ?? '';
  /** Kept as it was on arrival: a new guest session reloads the wirds. */
  protected readonly title =
    inject(WirdStore)
      .wirds()
      .find((wird) => wird.id === this.wirdId)?.title ?? '';
  protected readonly form = new FormGroup({
    reason: new FormControl<ReportReason | null>(null, Validators.required),
    message: new FormControl('', {
      nonNullable: true,
      validators: [Validators.maxLength(REPORT_MESSAGE_MAX)],
    }),
  });
  private readonly value = toSignal(this.form.valueChanges, { initialValue: this.form.value });
  protected readonly needsMessage = computed(() => this.value().reason === 'other');
  /** Says why sending waits, or nothing when the report is ready. */
  protected readonly guidance = computed(() => {
    const { reason, message } = this.value();
    if (!this.network.online()) return 'Il faut Internet pour envoyer.';
    if (!reason) return 'Choisissez une raison.';
    return reason === 'other' && !message?.trim() ? 'Écrivez ce que vous avez vu.' : '';
  });
  protected readonly sending = signal(false);
  protected readonly sent = signal(false);
  protected readonly error = signal('');

  protected async send(): Promise<void> {
    const { reason, message } = this.form.getRawValue();
    if (!reason || this.guidance() || this.form.invalid || this.sending()) return;
    this.sending.set(true);
    this.error.set('');
    try {
      await this.api.send(this.wirdId, reason, message.trim());
      this.sent.set(true);
    } catch (error) {
      this.error.set(
        error instanceof RateLimitError
          ? 'Vous avez déjà beaucoup signalé aujourd’hui. Réessayez demain.'
          : 'Ce n’est pas envoyé. Vérifiez Internet et réessayez.',
      );
    } finally {
      this.sending.set(false);
    }
  }
}
