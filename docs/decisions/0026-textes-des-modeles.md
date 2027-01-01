# 0026 — Textes des modèles de départ

Date : 1er janvier 2027. Statut : livré, relecture religieuse à faire.

## Contexte

Les quatre modèles avaient un nom et un nombre, mais aucun texte. La personne devait donc écrire
elle-même la formule.

## Décision

Chaque modèle porte l’arabe, la prononciation, le sens en français et en anglais. Une fois le
modèle choisi, ces textes remplissent le wird. La personne peut les changer.

| Modèle | Source du texte arabe |
| --- | --- |
| Salat ala Nabi | Al-Boukhari 4797, début de la formule |
| Salatoul Fatihi | Wikipédia en arabe et en anglais (voir la remarque) |
| Al Fatiha | Coran, sourate 1, texte « simple » d’alquran.cloud |
| Istighfar | Mouslim, réponse d’Al-Awza‘i sur la demande de pardon (n° 1334 dans hadith-api) |
| Tahlil | At-Tirmidhi 3383 |

- Salatoul Fatihi est ajoutée comme cinquième modèle. Les deux pages Wikipédia écrivent
  « الْهَادِي » et « مُحَمَّدِ ». Nous écrivons « وَالْهَادِي » et « مُحَمَّدٍ », à confirmer à la relecture.
- Sens de la Fatiha : Hamidullah en français, Sahih International en anglais.
- Prononciations et autres traductions : écrites pour WirdLink, avec des lettres faciles à lire.
- La Fatiha suit la lecture Hafs (« Mâliki »). La lecture Warch, courante au Sénégal, dit
  « Maliki ».

## Limites

- Une personne compétente doit relire les textes avant leur mise en ligne.
- La migration `20270101200000_default_template_texts.sql` ne touche pas un modèle renommé ou
  déjà écrit par l’équipe.

## Tailles de texte

Pour que l’ordre de lecture soit le même partout : titre de page 24, titre de partie 20, nom d’un
wird dans une liste 18, texte et boutons 16, précisions 14. Deux graisses seulement : 600 et 800.
