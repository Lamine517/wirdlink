import { I18nService } from '../../../../core/services/i18n';
import { Translate } from '../../../../shared/pipes/translate';
import { Icon, IconName } from '../../../../shared/components/icon/icon';
import { Appearance, ThemePreference } from '../../../../core/services/appearance';
import { BackButton } from '../../../../shared/components/back-button/back-button';
import { ChangeDetectionStrategy, Component, computed, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { DeviceInstall } from '../../../../core/services/device-install';
import { AuthFlow, rememberAuthReturn } from '../../../auth/data-access/auth-flow';
import { AppConfig } from '../../../../core/config/app-config';
import { CycleReminders } from '../../../../core/services/cycle-reminders';

@Component({
  selector: 'app-preferences-page',
  imports: [Translate, Icon, BackButton, RouterLink],
  templateUrl: './preferences-page.html',
  styleUrl: './preferences-page.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class PreferencesPage {
  protected readonly i18n = inject(I18nService);
  protected readonly config = inject(AppConfig);
  protected readonly auth = inject(AuthFlow);
  protected readonly reminders = inject(CycleReminders);
  protected readonly appearance = inject(Appearance);
  protected readonly themes: { value: ThemePreference; label: string }[] = [
    { value: 'auto', label: 'Automatique' },
    { value: 'light', label: 'Clair' },
    { value: 'dark', label: 'Sombre' },
  ];
  protected readonly install = inject(DeviceInstall);
  protected readonly links = computed<{ path: string; icon: IconName; label: string }[]>(() => [
    { path: '/aide', icon: 'book', label: 'Aide' },
    { path: '/confidentialite', icon: 'lock', label: 'Vos informations' },
    { path: '/conditions', icon: 'shield', label: 'Règles d’utilisation' },
    ...(this.config.donations().enabled
      ? [{ path: '/soutenir', icon: 'heart' as const, label: 'Faire un don' }]
      : []),
  ]);
  protected readonly ios =
    /iPad|iPhone|iPod/.test(navigator.userAgent) ||
    (/Macintosh/.test(navigator.userAgent) && navigator.maxTouchPoints > 1);

  protected preparePublish(): void {
    rememberAuthReturn('/preferences');
  }
}
