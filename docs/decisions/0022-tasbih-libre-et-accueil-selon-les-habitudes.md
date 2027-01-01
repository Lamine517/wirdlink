# 0022 — Tasbih libre, accueil selon les habitudes et fond blanc

- Date : 2027-01-01
- Statut : accepté pour l'onglet et les trois tasbihs ; proposé pour le reste
- Responsable : équipe WirdLink

## Contexte

WirdLink s'adresse à un public peu habitué aux applications. Les demandes reçues : compter sans
wird, retrouver les trois tasbihs de `dahiraconnect-sites`, remplacer les perles de progression
jugées trop grandes, réduire le nombre d'appuis et adapter l'application au quotidien de chacun.
Cette décision révise la navigation de la décision 0001 et le compteur de la décision 0007.

## Options

- Tasbih : seulement dans une part, ou aussi dans un onglet libre.
- Habitudes : calcul sur le serveur, ou calcul dans l'application à partir des parts déjà chargées.
  Le serveur permettrait des rappels plus fins, mais créerait un profil de pratique religieuse.

## Décision

- Quatre onglets : Accueil, Mes parts, Tasbih, Créer (Tasbih passé en troisième le 1er janvier 2027,
  pour garder « Mes parts » près de l’accueil). L'onglet Tasbih suit l'option `tasbih`.
- Trois modèles (Perles, Rond, Compteur), choisis une fois pour tous les compteurs. Une roue dentée
  ouvre les réglages ; le son de fin double la vibration, peu fiable sur iPhone.
- Après « Je commence », le compteur s'ouvre directement.
- Accueil : d'abord la part en cours ; sinon le wird répétitif déjà rejoint, ouvert et pas encore
  fait dans le cycle. Le vendredi, le wird du vendredi passe devant ; sinon le plus fréquent.
- Parmi les wirds suivis, ceux qui restent à faire passent avant ceux déjà faits.
- La quantité de la dernière fois est déjà inscrite si elle reste disponible.
- Les habitudes se calculent dans l'application, sans nouvelle donnée envoyée ni enregistrée.
- Fond blanc en thème clair. Noto Naskh Arabic pour l'arabe ; Nunito Sans reste la police latine.

## Conséquences et validation

Les règles sont dans `features/wirds/data-access/daily-wird.ts` et testées. Une part sans date
compte dans le cycle en cours : le wird n'est alors pas proposé. Un nouvel utilisateur ne voit pas
de suggestion. Aucune migration. Retour arrière : désactiver l'option `tasbih` retire l'onglet ;
retirer `app-daily-wird` de l'accueil supprime la suggestion.
