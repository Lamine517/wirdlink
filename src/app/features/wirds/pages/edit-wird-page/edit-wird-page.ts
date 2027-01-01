import { Translate } from '../../../../shared/pipes/translate';
import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { WirdStore } from '../../../../core/wird-store';
import { Icon } from '../../../../shared/components/icon/icon';
import { BackButton } from '../../../../shared/components/back-button/back-button';
import { RequestState } from '../../../../shared/components/request-state/request-state';
import { EmptyState } from '../../../../shared/components/empty-state/empty-state';

@Component({
  selector: 'app-edit-wird-page',
  imports: [Translate, Icon, ReactiveFormsModule, BackButton, RequestState, EmptyState],
  template: `
    <app-back-button />
    <h1>{{ 'Modifier le wird' | t }}</h1>
    @if (wird?.isOwner) {
      <form class="form-stack" [formGroup]="form" (ngSubmit)="save()">
        <label for="edit-title">{{ 'Nom du wird' | t }}</label>
        <input id="edit-title" formControlName="title" maxlength="100" required />
        <label for="edit-target">{{ 'Combien en tout' | t }}</label>
        <input
          id="edit-target"
          type="number"
          inputmode="numeric"
          formControlName="target"
          [min]="minimum"
          step="1"
          required
          aria-describedby="edit-target-hint"
        />
        <p id="edit-target-hint" class="text-secondary">
          {{ 'Au moins {minimum}, car des parts sont déjà prises.' | t: { minimum: minimum } }}
        </p>
        <label for="edit-description">{{ 'Explication (si vous voulez)' | t }}</label>
        <textarea
          id="edit-description"
          formControlName="description"
          maxlength="1000"
          rows="3"
        ></textarea>
        <label for="edit-instructions">{{
          'À lire avant de commencer (si vous voulez)' | t
        }}</label>
        <textarea
          id="edit-instructions"
          formControlName="instructions"
          maxlength="1000"
          rows="4"
        ></textarea>
        <p class="text-secondary">
          {{ 'Les dates, la photo et la voix ne changent pas.' | t }}
        </p>
        <app-request-state
          [error]="error()"
          [loading]="busy()"
          [loadingLabel]="'Enregistrement…' | t"
        />
        <button
          class="button button--primary"
          type="submit"
          [disabled]="form.invalid || busy() || form.pristine"
        >
          <app-icon name="check" [size]="22" />{{ 'Enregistrer' | t }}
        </button>
      </form>
    } @else {
      <app-empty-state
        icon="assets/icons/phosphor/lock-key.svg"
        actionIcon="home"
        [title]="'Vous ne pouvez pas modifier ce wird' | t"
        [description]="'Seule la personne qui a créé ce wird peut le modifier.' | t"
        [actionLabel]="'Retour à l’accueil' | t"
        actionLink="/"
      />
    }
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class EditWirdPage {
  private readonly store = inject(WirdStore);
  private readonly router = inject(Router);
  private readonly id = inject(ActivatedRoute).snapshot.paramMap.get('id') ?? '';
  protected readonly wird = this.store.wirds().find((item) => item.id === this.id);
  protected readonly minimum = Math.max(
    1,
    (this.wird?.completed ?? 0) + (this.wird?.reserved ?? 0),
  );
  protected readonly busy = signal(false);
  protected readonly error = signal('');
  protected readonly form = new FormGroup({
    title: new FormControl(this.wird?.title ?? '', {
      nonNullable: true,
      validators: [Validators.required, Validators.maxLength(100)],
    }),
    target: new FormControl(this.wird?.target ?? 1, {
      nonNullable: true,
      validators: [Validators.required, Validators.min(this.minimum), Validators.max(2147483647)],
    }),
    description: new FormControl(this.wird?.description ?? '', {
      nonNullable: true,
      validators: [Validators.maxLength(1000)],
    }),
    instructions: new FormControl(this.wird?.instructions ?? '', {
      nonNullable: true,
      validators: [Validators.maxLength(1000)],
    }),
  });
  protected async save(): Promise<void> {
    if (!this.wird?.isOwner || this.busy() || this.form.invalid) return;
    const changes = this.form.getRawValue();
    if (!changes.title.trim() || !Number.isSafeInteger(changes.target)) {
      this.error.set('Vérifiez le nom et le nombre.');
      return;
    }
    this.busy.set(true);
    this.error.set('');
    try {
      await this.store.update(this.id, changes);
      await this.router.navigate(['/wird', this.id]);
    } catch {
      this.error.set('Ce n’est pas enregistré. Vérifiez Internet et le nombre, puis réessayez.');
    } finally {
      this.busy.set(false);
    }
  }
}
