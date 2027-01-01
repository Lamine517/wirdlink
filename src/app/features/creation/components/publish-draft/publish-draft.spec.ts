import { TestBed } from '@angular/core/testing';
import { RouterTestingHarness } from '@angular/router/testing';
import { appConfig } from '../../../../app.config';
import { WIRD_TEST_PROVIDER } from '../../../../testing/wird-fixtures.spec';
import { gatewayStub } from '../../../../testing/frontend-gateway.spec';
import { FRONTEND_GATEWAY } from '../../../../core/services/frontend-gateway';
import { I18nService } from '../../../../core/services/i18n';
import { CreationDraftStore } from '../../data-access/creation-draft';

describe('Translated publication action', () => {
  beforeEach(() => {
    localStorage.removeItem('wirdlink.creation.v1');
    localStorage.removeItem('wirdlink.language.v1');
  });
  afterEach(() => {
    localStorage.removeItem('wirdlink.creation.v1');
    localStorage.removeItem('wirdlink.language.v1');
    document.documentElement.lang = 'fr';
    document.documentElement.dir = 'ltr';
  });

  for (const signedIn of [false, true]) {
    it(`translates the fields and the publication action with signedIn=${signedIn}`, async () => {
      const gateway = gatewayStub();
      gateway.restoreSession.and.resolveTo(signedIn ? { id: 'owner' } : null);
      TestBed.configureTestingModule({
        providers: [
          ...appConfig.providers,
          WIRD_TEST_PROVIDER,
          { provide: FRONTEND_GATEWAY, useValue: gateway },
        ],
      });
      const draft = TestBed.inject(CreationDraftStore);
      draft.updateContent({
        title: 'Mon texte personnel',
        target: 12222,
        description: 'Ma description',
      });
      const harness = await RouterTestingHarness.create('/creer/contenu');
      await harness.fixture.whenStable();
      const i18n = TestBed.inject(I18nService);
      for (const locale of ['en', 'ar'] as const) {
        i18n.setLocale(locale);
        harness.detectChanges();
        const page = harness.routeNativeElement!;
        expect(page.querySelector('.publish')?.textContent?.trim()).toBe(
          i18n.translate(signedIn ? 'Publier' : 'Se connecter et publier'),
        );
        expect(page.querySelector('.recurrence-options')?.textContent).toContain(
          i18n.translate('Une fois'),
        );
        expect(page.textContent).not.toContain('Se connecter et publier');
        expect(page.textContent).not.toContain('Ajouter si besoin');
        expect(page.textContent).not.toContain('Une fois');
        expect(page.querySelector<HTMLInputElement>('#draft-title')?.value).toBe(
          'Mon texte personnel',
        );
      }
    });
  }
});
