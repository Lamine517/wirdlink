# 0025 — Signaler un wird

- Date : 2027-01-01
- Statut : accepté
- Responsable : équipe WirdLink

## Contexte

L'équipe pouvait masquer un wird, mais personne ne pouvait le lui signaler dans l'application.

## Options

- Un formulaire général qui demande le lien, la raison, un texte et un e-mail.
- Un bouton sur le wird : le lien est déjà connu, une seule question est obligatoire.

## Décision

- « Signaler ce wird » en bas du wird, absent pour son créateur. Page `/wird/:id/signaler`.
- Six raisons adaptées à WirdLink. Le texte est facultatif, sauf pour « Autre chose ».
- Pas de compte ni d'e-mail demandés. Une session invitée est ouverte, comme pour une part.
- L'équipe voit la raison et le texte, jamais qui a signalé. Le créateur n'en est pas averti.
- Un signalement par personne et par wird (le nouveau remplace l'ancien), dix wirds par jour.
- Dans l'administration : filtre « Signalés », puis « Masquer » ou « C'est réglé ».
- Un wird avec code signalé apparaît sans son titre ni sa description.

## Conséquences et validation

La migration `20270101190000_wird_reports.sql` doit être appliquée avant la mise en ligne.
Aucune alerte n'est envoyée à l'équipe : il faut ouvrir l'administration. La personne qui signale
ne reçoit pas de réponse. Contrôle : `supabase/tests/wird-reports.sql`.
