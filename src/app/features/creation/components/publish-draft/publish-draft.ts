import { Translate } from '../../../../shared/pipes/translate';
import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  computed,
  inject,
  input,
  output,
  signal,
} from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { AuthFlow, rememberAuthReturn } from '../../../auth/data-access/auth-flow';
import { PublicationFlow } from '../../../publication/data-access/publication-flow';
import { NetworkStatus } from '../../../../core/services/network-status';
import { RequestState } from '../../../../shared/components/request-state/request-state';
import {
  CreationDraftStore,
  isContentValid,
  isScheduleValid,
  todayDate,
} from '../../data-access/creation-draft';
import { Icon } from '../../../../shared/components/icon/icon';
import { PrivateLimitError } from '../../../../core/services/frontend-gateway';
import { PassService } from '../../../../core/pass/pass-service';

/** Last block of the creation page: what is missing, then the publication itself. */
@Component({
  selector: 'app-publish-draft',
  imports: [Translate, RouterLink, RequestState, Icon],
  templateUrl: './publish-draft.html',
  styleUrl: './publish-draft.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class PublishDraft {
  readonly recording = input(false);
  readonly startTodayRequested = output<void>();
  private readonly draft = inject(CreationDraftStore).draft;
  protected readonly auth = inject(AuthFlow);
  protected readonly publication = inject(PublicationFlow);
  protected readonly network = inject(NetworkStatus);
  protected readonly error = signal('');
  protected readonly privateLimit = signal(false);
  protected readonly passes = inject(PassService);
  private readonly published = signal(false);
  /** Tells why the button waits, so that it never looks broken. */
  protected readonly hint = computed(() => {
    if (this.published() || this.publication.busy()) return '';
    if (!isContentValid(this.draft())) return 'Écrivez un nom et un nombre pour publier.';
    if (!isScheduleValid(this.draft()))
      return this.startPassed()
        ? ''
        : 'Vérifiez les dates : le premier jour ne peut pas être passé, et le dernier jour vient après.';
    if (this.recording()) return 'Arrêtez l’enregistrement de la voix avant de publier.';
    if (!this.network.online()) return 'Il faut Internet pour publier.';
    return '';
  });
  private readonly router = inject(Router);
  private readonly destroyRef = inject(DestroyRef);

  protected canSubmit(): boolean {
    return (
      isContentValid(this.draft()) &&
      isScheduleValid(this.draft()) &&
      !this.recording() &&
      !this.publication.busy() &&
      this.network.online() &&
      !this.auth.restoring()
    );
  }

  protected startPassed(): boolean {
    const start = this.draft().startDate;
    return /^\d{4}-\d{2}-\d{2}$/.test(start) && start < todayDate();
  }

  protected async publish(): Promise<void> {
    if (!this.canSubmit()) return;
    this.error.set('');
    this.privateLimit.set(false);
    if (!this.auth.session()) {
      rememberAuthReturn('/creer/contenu');
      await this.router.navigateByUrl('/connexion');
      return;
    }
    try {
      if (!(await this.publication.publish())) {
        this.error.set('Le wird n’est pas publié. Votre texte est gardé, réessayez.');
        return;
      }
      this.published.set(true);
      if (!this.destroyRef.destroyed)
        await this.router.navigateByUrl(
          '/partage/' + encodeURIComponent(this.publication.receipt()!.id),
        );
    } catch (error) {
      if (error instanceof PrivateLimitError) {
        void this.passes.loadSettings();
        this.privateLimit.set(true);
        return;
      }
      this.error.set('Le wird n’est pas publié. Votre texte est gardé, réessayez.');
    }
  }
}
