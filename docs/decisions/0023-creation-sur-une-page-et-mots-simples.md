# 0023 — Création sur une page et mots simples

- Date : 2027-01-01
- Statut : accepté
- Responsable : équipe WirdLink

## Contexte

Créer un wird demandait quatre écrans alors que seuls le nom et le nombre sont obligatoires.
Plusieurs mots (brouillon, consignes, objectif, actualiser) sont difficiles pour le grand public.
Cette décision révise PR-04 (trois étapes Quoi / Quand / Aperçu).

## Options

- Garder les trois étapes et raccourcir la première.
- Une page : l'essentiel visible, le reste replié. Moins d'étapes, mais plus d'aperçu séparé.

## Décision

- Une page `/creer/contenu` : nom, nombre, rythme, puis « Publier ».
- Voix, photo, texte, dates et visibilité sont des cartes repliées. Leur valeur reste lisible,
  surtout « Qui peut voir ? », car un wird est public par défaut.
- `/creer/calendrier` et `/creer/apercu` renvoient vers cette page.
- Une phrase dit toujours pourquoi « Publier » attend. Publier est bloqué pendant un enregistrement.
- Textes courts, mots courants, une icône sur les actions. « Garder… » et « Fermer » restent sans icône.

## Conséquences et validation

La photo s'affiche entière dans sa carte, puisqu'il n'y a plus d'aperçu. Les brouillons déjà
enregistrés restent lisibles. Retour arrière : restaurer les pages depuis l'historique Git.
