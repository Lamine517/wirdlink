import { AuthFlow } from './features/auth/data-access/auth-flow';
import { inject } from '@angular/core';
import { WirdStore } from './core/wird-store';
import { Router, Routes } from '@angular/router';
import { AppConfig } from './core/config/app-config';
import { readableWird } from './features/access/data-access/wird-access';
import { ADMIN_PATH, adminGuard } from './features/admin/data-access/admin-guard';
import { adminSection, adminSectionGuard } from './features/admin/data-access/admin-sections';

export const routes: Routes = [
  {
    path: '',
    loadComponent: () =>
      import('./features/wirds/pages/home-page/home-page').then((m) => m.HomePage),
    title: 'Les wirds · WirdLink',
  },
  {
    path: 'tasbih',
    // No wait for the server: counting must open at once, even offline.
    canActivate: [() => inject(AppConfig).features().tasbih || inject(Router).parseUrl('/')],
    loadComponent: () =>
      import('./features/tasbih/pages/free-tasbih-page/free-tasbih-page').then(
        (m) => m.FreeTasbihPage,
      ),
    title: 'Tasbih · WirdLink',
  },
  {
    path: 'mes-parts',
    loadComponent: () =>
      import('./features/participation/pages/my-parts-page/my-parts-page').then(
        (m) => m.MyPartsPage,
      ),
    title: 'Mes parts · WirdLink',
  },
  {
    path: 'mes-parts/:id/compteur',
    canActivate: [
      async (route) => {
        const store = inject(WirdStore);
        const auth = inject(AuthFlow);
        const config = inject(AppConfig);
        const router = inject(Router);
        await Promise.all([auth.ready, config.load()]);
        if (!config.features().tasbih) return router.parseUrl('/mes-parts');
        const id = route.paramMap.get('id') ?? '';
        if (store.parts().some((part) => part.id === id)) void store.refresh();
        else await store.refresh();
        return true;
      },
    ],
    loadComponent: () =>
      import('./features/tasbih/pages/tasbih-page/tasbih-page').then((m) => m.TasbihPage),
    title: 'Mon tasbih · WirdLink',
  },
  {
    path: 'wird/:id/modifier',
    canActivate: [readableWird],
    loadComponent: () =>
      import('./features/wirds/pages/edit-wird-page/edit-wird-page').then((m) => m.EditWirdPage),
    title: 'Modifier le wird · WirdLink',
  },
  {
    path: 'wird/:id/signaler',
    canActivate: [readableWird],
    loadComponent: () =>
      import('./features/report/pages/report-page/report-page').then((m) => m.ReportPage),
    title: 'Signaler ce wird · WirdLink',
  },
  {
    path: 'wird/:id',
    canActivate: [readableWird],
    loadComponent: () =>
      import('./features/participation/pages/participate-page/participate-page').then(
        (m) => m.ParticipatePage,
      ),
    title: 'Je participe · WirdLink',
  },
  {
    path: 'merci/:id',
    canActivate: [readableWird],
    loadComponent: () =>
      import('./features/participation/pages/thank-you-page/thank-you-page').then(
        (m) => m.ThankYouPage,
      ),
    title: 'Merci · WirdLink',
  },
  {
    path: 'wird/:id/participants',
    canActivate: [readableWird],
    loadComponent: () =>
      import('./features/participation/pages/participants-page/participants-page').then(
        (m) => m.ParticipantsPage,
      ),
    title: 'Les participants · WirdLink',
  },
  {
    path: 'preferences',
    loadComponent: () =>
      import('./features/preferences/pages/preferences-page/preferences-page').then(
        (m) => m.PreferencesPage,
      ),
    title: 'Réglages · WirdLink',
  },
  {
    path: 'soutenir',
    loadComponent: () =>
      import('./features/support/pages/support-page/support-page').then((m) => m.SupportPage),
    title: 'Soutenir WirdLink',
  },
  {
    path: 'acces/:id',
    loadComponent: () =>
      import('./features/access/pages/access-page/access-page').then((m) => m.AccessPage),
    title: 'Accès privé · WirdLink',
  },
  {
    path: 'profil',
    loadComponent: () =>
      import('./features/profile/pages/profile-page/profile-page').then((m) => m.ProfilePage),
    title: 'Mon profil · WirdLink',
  },
  {
    path: 'profil/modifier',
    loadComponent: () =>
      import('./features/profile/pages/profile-edit-page/profile-edit-page').then(
        (m) => m.ProfileEditPage,
      ),
    title: 'Modifier mon profil · WirdLink',
  },
  {
    path: 'pass',
    loadComponent: () =>
      import('./features/pass/pages/pass-page/pass-page').then((m) => m.PassPage),
    title: 'Pass dahira · WirdLink',
  },
  {
    path: ADMIN_PATH,
    canActivate: [adminGuard],
    loadComponent: () =>
      import('./features/admin/pages/admin-page/admin-page').then((m) => m.AdminPage),
    title: 'Administration · WirdLink',
  },
  {
    path: `${ADMIN_PATH}/:section`,
    canActivate: [adminGuard, adminSectionGuard],
    loadComponent: () =>
      import('./features/admin/pages/admin-section-page/admin-section-page').then(
        (m) => m.AdminSectionPage,
      ),
    title: (route) =>
      `${adminSection(route.paramMap.get('section'))?.title ?? 'Administration'} · WirdLink`,
  },
  {
    path: 'connexion',
    loadComponent: () =>
      import('./features/auth/pages/sign-in-page/sign-in-page').then((m) => m.SignInPage),
    title: 'Connexion · WirdLink',
  },
  {
    path: 'connexion/retour',
    loadComponent: () =>
      import('./features/auth/pages/sign-in-page/sign-in-page').then((m) => m.SignInPage),
    title: 'Votre connexion · WirdLink',
  },
  {
    path: 'partage',
    loadComponent: () =>
      import('./features/publication/pages/share-page/share-page').then((m) => m.SharePage),
    title: 'Partager · WirdLink',
  },
  {
    path: 'partage/:id',
    loadComponent: () =>
      import('./features/publication/pages/share-page/share-page').then((m) => m.SharePage),
    title: 'Partager ce wird · WirdLink',
  },
  {
    path: 'creer',
    loadComponent: () =>
      import('./features/creation/pages/create-page/create-page').then((m) => m.CreatePage),
    title: 'Créer · WirdLink',
  },
  {
    path: 'creer/contenu',
    loadComponent: () =>
      import('./features/creation/pages/content-page/content-page').then((m) => m.ContentPage),
    title: 'Mon wird · WirdLink',
  },
  // Former steps, kept for links and sign-in returns already in use.
  { path: 'creer/calendrier', redirectTo: 'creer/contenu' },
  { path: 'creer/apercu', redirectTo: 'creer/contenu' },
  {
    path: 'aide',
    loadComponent: () =>
      import('./features/information/pages/information-page').then((m) => m.InformationPage),
    title: 'Aide · WirdLink',
    data: {
      editable: 'help',
      title: 'Comment participer ?',
      paragraphs: [
        'Choisissez un wird et touchez Je participe. Choisissez votre nombre, puis touchez Je commence.',
        'Le compteur s’ouvre. Touchez-le à chaque lecture.',
        'Quand vous avez tout lu, touchez J’ai fini. Vous retrouvez tout dans Mes parts.',
        'Pour créer un wird, touchez Créer. Écrivez le nom et le nombre, puis touchez Publier. Il faut se connecter pour publier.',
        'Pour modifier, partager, copier ou supprimer votre wird, ouvrez-le et touchez les trois points.',
        'Tasbih sert à compter librement, sans wird.',
        'Touchez la roue pour changer la langue, les couleurs ou le tasbih.',
      ],
      icons: ['hand', 'tap', 'check', 'plus', 'more', 'tasbih', 'settings'],
    },
  },
  {
    path: 'confidentialite',
    loadComponent: () =>
      import('./features/information/pages/information-page').then((m) => m.InformationPage),
    title: 'Vos informations · WirdLink',
    data: {
      title: 'Vos informations',
      paragraphs: [
        'Votre compteur et le wird que vous préparez restent sur ce téléphone. Vos wirds publiés et vos parts sont gardés sur Internet.',
        'Vous pouvez vous connecter avec Google ou un lien reçu par email. Votre profil est facultatif.',
        'Votre prénom, votre nom et votre organisation peuvent apparaître comme auteur de vos wirds. ',
        'Depuis Mon profil, vous pouvez modifier vos informations, vous déconnecter ou supprimer votre compte et vos wirds.',
        'À la publication, vos photos et fichiers audio sont enregistrés dans un espace protégé et accessibles aux personnes autorisées à voir le wird.',
        'Un wird public est visible par toute personne qui possède son lien. Un wird avec un code demande ce code. Partagez-le seulement avec les personnes de votre choix.',
      ],
    },
  },
  {
    path: 'conditions',
    loadComponent: () =>
      import('./features/information/pages/information-page').then((m) => m.InformationPage),
    title: 'Règles d’utilisation · WirdLink',
    data: {
      editable: 'conditions',
      title: 'Règles d’utilisation',
      paragraphs: [
        'WirdLink est un projet bénévole et gratuit. Les dons sont facultatifs et ne donnent aucun avantage dans l’application.',
        'Quand vous touchez Je commence, la part est à vous. Quand vous touchez J’ai fini, vos lectures s’ajoutent au total de tous.',
        'Publiez seulement les textes, images et audios que vous avez le droit de partager. Ne publiez pas les informations personnelles d’une autre personne sans son accord.',
      ],
    },
  },
  { path: '**', redirectTo: '' },
];
