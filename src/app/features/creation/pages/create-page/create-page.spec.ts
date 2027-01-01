import { DEFAULT_TEMPLATES } from '../../../../core/config/app-config';
import { WRITTEN_TEMPLATES } from '../../data-access/written-templates';
import { I18nService } from '../../../../core/services/i18n';
import { WIRD_TEST_PROVIDER } from '../../../../testing/wird-fixtures.spec';
import { TestBed } from '@angular/core/testing';
import { RouterTestingHarness } from '@angular/router/testing';
import { appConfig } from '../../../../app.config';
import { CreationDraftStore } from '../../data-access/creation-draft';
import { AppConfig, templateDescription } from '../../../../core/config/app-config';
import { FRONTEND_GATEWAY } from '../../../../core/services/frontend-gateway';
import { gatewayStub } from '../../../../testing/frontend-gateway.spec';

function templateButton(harness: RouterTestingHarness, title: string): HTMLButtonElement {
  const button = [
    ...harness.routeNativeElement!.querySelectorAll<HTMLButtonElement>('.template-card'),
  ].find((item) => item.querySelector('strong')?.textContent?.trim() === title);
  if (!button) throw new Error(`Template not found: ${title}`);
  return button;
}

describe('Creation flow', () => {
  beforeEach(() => TestBed.configureTestingModule({ providers: [WIRD_TEST_PROVIDER] }));
  beforeEach(() => {
    localStorage.removeItem('wirdlink.creation.v1');
    TestBed.configureTestingModule({
      providers: [...appConfig.providers, { provide: FRONTEND_GATEWAY, useValue: gatewayStub() }],
    });
  });
  afterEach(() => localStorage.removeItem('wirdlink.creation.v1'));

  function chooseDay(harness: RouterTestingHarness, question: string): void {
    harness
      .routeNativeElement!.querySelectorAll<HTMLButtonElement>(question + ' button')[1]
      .click();
    harness.detectChanges();
  }

  function setValue(harness: RouterTestingHarness, selector: string, value: string): void {
    const input = harness.routeNativeElement!.querySelector<HTMLInputElement>(selector)!;
    input.value = value;
    input.dispatchEvent(new Event('input', { bubbles: true }));
    harness.detectChanges();
  }
  const publish = (harness: RouterTestingHarness) =>
    harness.routeNativeElement!.querySelector<HTMLButtonElement>('.publish')!;

  it('offers the custom template first without pre-filling its title or target', async () => {
    const harness = await RouterTestingHarness.create('/creer');
    const first = harness.routeNativeElement!.querySelector<HTMLButtonElement>('.template-card')!;
    expect(first.querySelector('strong')?.textContent?.trim()).toBe('Mon propre wird');
    first.click();
    await harness.fixture.whenStable();
    harness.detectChanges();
    expect(TestBed.inject(CreationDraftStore).draft().title).toBe('');
    expect(TestBed.inject(CreationDraftStore).draft().target).toBeNull();
    expect(publish(harness).disabled).toBeTrue();
  });

  it('offers the templates set in the back office', async () => {
    TestBed.inject(AppConfig).templates.set([
      {
        id: 'dalail',
        title: 'Dalail al Khayrat',
        target: 41,
        icon: 'book',
        text: {
          ar: 'دلائل الخيرات',
          latin: 'Dalāʾil al-Khayrāt',
          fr: 'Recueil de prières sur le Prophète',
          en: '',
        },
      },
    ]);
    const harness = await RouterTestingHarness.create('/creer');
    const titles = [...harness.routeNativeElement!.querySelectorAll('.template-card strong')].map(
      (item) => item.textContent?.trim(),
    );
    expect(titles).toEqual(['Mon propre wird', 'Dalail al Khayrat']);
    const card = templateButton(harness, 'Dalail al Khayrat');
    expect(card.textContent).toContain('Dalāʾil al-Khayrāt');
    expect(card.textContent).toContain('Recueil de prières sur le Prophète');
    card.click();
    await harness.fixture.whenStable();
    const draft = TestBed.inject(CreationDraftStore).draft();
    expect(draft.target).toBe(41);
    expect(draft.description).toBe(
      'دلائل الخيرات\n\nDalāʾil al-Khayrāt\n\nRecueil de prières sur le Prophète',
    );
  });

  it('fills the new wird with the formula, its pronunciation and its meaning', async () => {
    const harness = await RouterTestingHarness.create('/creer');
    expect(WRITTEN_TEMPLATES.map(({ id, title, target }) => [id, title, target])).toEqual(
      DEFAULT_TEMPLATES.map(({ id, title, target }) => [id, title, target]),
    );
    for (const template of WRITTEN_TEMPLATES) {
      const description = templateDescription(template.text, 'fr');
      expect(description).withContext(template.id).toContain(template.text.ar);
      expect(description).withContext(template.id).toContain(template.text.latin);
      expect(description).withContext(template.id).toContain(template.text.fr);
      expect(description.length).toBeLessThanOrEqual(1000);
    }
    templateButton(harness, 'Istighfar').click();
    await harness.fixture.whenStable();
    harness.detectChanges();
    const options = harness.routeNativeElement!.querySelectorAll('app-draft-option');
    expect(options[0].textContent).toContain('Texte à lire');
    expect(TestBed.inject(CreationDraftStore).draft().description).toBe(
      'أَسْتَغْفِرُ اللَّهَ\n\nAstaghfiroullah\n\nJe demande pardon à Allah.',
    );
  });

  it('makes a template ready to publish on a single page', async () => {
    const harness = await RouterTestingHarness.create('/creer');
    templateButton(harness, 'Salat ala Nabi').click();
    await harness.fixture.whenStable();
    harness.detectChanges();
    const page = harness.routeNativeElement!;
    expect(page.querySelector('h1')?.textContent).toBe('Mon wird');
    expect(publish(harness).disabled).toBeFalse();
    expect(page.querySelectorAll('details[open]').length).toBe(0);
    expect(page.textContent).toContain('Dès aujourd’hui');
    expect(page.textContent).toContain('Tout le monde');
  });

  it('keeps every change in the draft and shows the chosen access while folded', async () => {
    const harness = await RouterTestingHarness.create('/creer');
    templateButton(harness, 'Salat ala Nabi').click();
    await harness.fixture.whenStable();
    harness.detectChanges();
    setValue(harness, '#draft-title', 'Notre wird');
    setValue(harness, '#draft-target', '500');
    chooseDay(harness, '.dates__start');
    setValue(harness, '#draft-start', '2099-05-01');
    const page = harness.routeNativeElement!;
    const rhythms = [...page.querySelectorAll<HTMLElement>('.recurrence-options label')];
    expect(rhythms.map((label) => label.textContent?.trim())).toEqual([
      'Une fois',
      'Tous les jours',
      'Chaque vendredi',
    ]);
    rhythms[2].click();
    [...page.querySelectorAll<HTMLLabelElement>('.option-choice')]
      .find((label) => label.textContent?.includes('Avec un code'))!
      .querySelector('input')!
      .click();
    harness.detectChanges();
    const values = [...page.querySelectorAll('.option__value')].map((item) => item.textContent);
    expect(values).toContain('Avec un code');
    expect(values.some((value) => value?.startsWith('À partir du'))).toBeTrue();
    const draft = TestBed.inject(CreationDraftStore).draft();
    expect([draft.title, draft.target, draft.startDate, draft.visibility]).toEqual([
      'Notre wird',
      500,
      '2099-05-01',
      'private',
    ]);
    await harness.navigateByUrl('/creer');
    expect(harness.routeNativeElement!.querySelector('.draft-resume')?.textContent).toContain(
      'Notre wird',
    );
  });

  it('moves a start date already passed to today in one tap', async () => {
    const draft = TestBed.inject(CreationDraftStore);
    draft.updateContent({ title: 'Ancien', target: 10, description: '' });
    draft.updateSchedule({ ...draft.draft(), startDate: '2020-01-01', endDate: '2020-01-02' });
    const harness = await RouterTestingHarness.create('/creer/contenu');
    await harness.fixture.whenStable();
    harness.detectChanges();
    expect(publish(harness).disabled).toBeTrue();
    [...harness.routeNativeElement!.querySelectorAll('button')]
      .find((button) => button.textContent?.includes('Commencer aujourd’hui'))!
      .click();
    harness.detectChanges();
    expect(draft.scheduleValid()).toBeTrue();
    expect(draft.draft().endDate).toBe('');
    expect(publish(harness).disabled).toBeFalse();
  });

  it('disables invalid objectives and sends the former steps to the single page', async () => {
    const harness = await RouterTestingHarness.create('/creer/apercu');
    expect(harness.routeNativeElement!.querySelector('h1')?.textContent).toBe('Mon wird');
    setValue(harness, '#draft-title', 'Wird');
    for (const target of ['0', '-1', '1.5']) {
      setValue(harness, '#draft-target', target);
      expect(publish(harness).disabled).toBeTrue();
    }
    await harness.navigateByUrl('/creer/calendrier');
    expect(harness.routeNativeElement!.querySelector('h1')?.textContent).toBe('Mon wird');
  });

  it('blocks an end date before the start and allows correction', async () => {
    const harness = await RouterTestingHarness.create('/creer');
    templateButton(harness, 'Salat ala Nabi').click();
    await harness.fixture.whenStable();
    harness.detectChanges();
    expect(harness.routeNativeElement!.querySelector('#draft-start')).toBeNull();
    chooseDay(harness, '.dates__start');
    chooseDay(harness, '.dates__end');
    setValue(harness, '#draft-start', '2099-05-02');
    setValue(harness, '#draft-end', '2099-05-01');
    expect(publish(harness).disabled).toBeTrue();
    setValue(harness, '#draft-end', '2099-05-03');
    expect(publish(harness).disabled).toBeFalse();
  });
});

describe('Draft replacement confirmation', () => {
  beforeEach(() => TestBed.configureTestingModule({ providers: [WIRD_TEST_PROVIDER] }));
  beforeEach(() => {
    localStorage.removeItem('wirdlink.creation.v1');
    TestBed.configureTestingModule({
      providers: [...appConfig.providers, { provide: FRONTEND_GATEWAY, useValue: gatewayStub() }],
    });
  });
  afterEach(() => localStorage.removeItem('wirdlink.creation.v1'));
  it('keeps optional instructions until replacing a draft is explicitly confirmed', async () => {
    const draft = TestBed.inject(CreationDraftStore);
    draft.updateContent({
      title: 'Mon brouillon',
      target: 500,
      description: 'Ma description',
      instructions: 'Fatiha ×1',
    });
    const harness = await RouterTestingHarness.create('/creer');
    templateButton(harness, 'Salat ala Nabi').click();
    harness.detectChanges();
    expect(
      harness.routeNativeElement!.querySelector<HTMLDialogElement>('#replace-draft')!.open,
    ).toBeTrue();
    expect(draft.draft().instructions).toBe('Fatiha ×1');
    const confirm = harness.routeNativeElement!.querySelector<HTMLButtonElement>(
      '#replace-draft .button--primary',
    )!;
    confirm.click();
    await harness.fixture.whenStable();
    harness.detectChanges();
    expect(harness.routeNativeElement!.querySelector('h1')?.textContent).toBe('Mon wird');
    expect(draft.draft().instructions).toBe('');
    expect(draft.draft().target).toBe(1000);
  });
});

describe('Translated creation templates', () => {
  beforeEach(() => {
    localStorage.removeItem('wirdlink.creation.v1');
    localStorage.removeItem('wirdlink.language.v1');
    TestBed.configureTestingModule({
      providers: [
        WIRD_TEST_PROVIDER,
        ...appConfig.providers,
        { provide: FRONTEND_GATEWAY, useValue: gatewayStub() },
      ],
    });
  });

  afterEach(() => {
    localStorage.removeItem('wirdlink.creation.v1');
    localStorage.removeItem('wirdlink.language.v1');
    document.documentElement.lang = 'fr';
    document.documentElement.dir = 'ltr';
  });

  it('updates the first custom card in the existing DOM when switching to English', async () => {
    const harness = await RouterTestingHarness.create('/creer');
    const first = harness.routeNativeElement!.querySelector<HTMLButtonElement>('.template-card')!;
    expect(first.querySelector('strong')?.textContent?.trim()).toBe('Mon propre wird');
    TestBed.inject(I18nService).setLocale('en');
    harness.detectChanges();
    expect(harness.routeNativeElement!.querySelector('.template-card')).toBe(first);
    expect(first.querySelector('strong')?.textContent?.trim()).toBe('My own wird');
    expect(first.textContent).toContain('Your own way');
    expect(first.textContent).not.toContain('Mon propre wird');
    expect(first.textContent).not.toContain('À votre façon');
    expect(document.documentElement.dir).toBe('ltr');
  });

  it('renders the custom title and description in Arabic with RTL direction', async () => {
    const harness = await RouterTestingHarness.create('/creer');
    TestBed.inject(I18nService).setLocale('ar');
    harness.detectChanges();
    const first = harness.routeNativeElement!.querySelector<HTMLButtonElement>('.template-card')!;
    expect(first.querySelector('strong')?.textContent?.trim()).toBe('وردي الخاص');
    expect(first.textContent).toContain('بطريقتك');
    expect(first.textContent).not.toContain('Mon propre wird');
    expect(first.textContent).not.toContain('À votre façon');
    expect(document.documentElement.lang).toBe('ar');
    expect(document.documentElement.dir).toBe('rtl');
  });
});
