# 0077 · 2026-12-18 · Recherche avancée et transparence du thème versionné

- **Jalon / tâches** : M3 (recherche et filtres), décision D-43
- **Commit** : « Recherche avancée et transparence du thème versionné » (Journal: 0077)

## Contexte

Demandes du porteur du 18/12/2026, après l'analyse en lecture seule des comptes du thème handicap (29 projets par la barre de recherche, 78 par le thème versionné ; de 84 à 78 du fait des périmètres par tutelles, explication validée) :

1. **Garder le thème versionné**, qui illustre l'usage de l'outil. Quand on le choisit, ses termes et ses champs remplissent un formulaire de recherche avancée, pour que la requête soit visible.
2. **Bulle d'information** sur la barre de recherche, avec les opérateurs admis.
3. **Formulaire de recherche avancée**, avec ajout de ligne, effacement, opérateurs booléens et champs sélectionnables (modèle : formulaires des bibliothèques en ligne).
4. **Plus tard** : vectorisation et recherche sémantique, recherche de l'assistant avec seuil ; retour critique demandé, proposition au parking lot.

## Réalisé

- **Règles** ([`avancee.ts`](../app/src/lib/avancee.ts), tests dans [`avancee.test.ts`](../app/src/lib/avancee.test.ts)) :
  - lignes « opérateur, champ, termes », lues de haut en bas : ET, OU, SAUF ;
  - champs : tous les champs, titre, mots-clés, titre ou mots-clés, résumé ;
  - termes : variantes séparées par OR (ou OU) ; un terme de plusieurs mots ou entre guillemets est cherché tel quel ; un astérisque final accepte toutes les terminaisons ;
  - correspondance : mot entier, sans casse, comme les requêtes versionnées (`rpf.rapport.appliquer`).
  - Les motifs passent en paramètre ; aucun terme saisi n'entre dans le texte SQL (test).
- **Calcul** ([`requetes.ts`](../app/src/lib/requetes.ts)) :
  - les projets retenus sont calculés une fois par jeu de lignes, puis mis en cache ;
  - les textes des projets sont mis en minuscules une seule fois, dans une sous-requête matérialisée ;
  - le résultat passe aux autres requêtes de la page sous la forme d'une liste de projets (paramètre `$15`) ;
  - les paramètres suivants sont décalés d'un rang (`$16`).
- **Équivalence vérifiée** sur la base locale : les lignes du thème handicap donnent les mêmes 93 projets que le calcul du pipeline (dont 32 en confiance haute), et 78 au grand établissement dans l'application.
  - Durée : environ 5 s pour les 14 lignes du thème au premier calcul, puis cache ; environ 2 s pour une recherche de quelques termes.
- **Formulaire** ([`RechercheAvancee.tsx`](../app/src/components/RechercheAvancee.tsx), [CSS](../app/src/components/RechercheAvancee.module.css)), sous la barre de recherche dans [`Filtres.tsx`](../app/src/components/Filtres.tsx) :
  - une ligne par groupe de termes ;
  - « Ajouter une ligne » et « Effacer » ;
  - sur petit écran, les termes passent sous l'opérateur et le champ.
- **Thème versionné** :
  - le choisir remplit le formulaire bloc par bloc, en deux lignes reliées par OU : les termes du titre dans « Titre ou mots-clés », les expressions du résumé dans « Résumé » ;
  - avec la confiance haute, seules les lignes du titre sont reprises ;
  - si les lignes ne changent pas, c'est le thème (calcul du pipeline, avec sa confiance) qui s'applique ;
  - si une ligne est modifiée, la recherche avancée remplace le thème.
- **Adresse de la page** ([`filtres.ts`](../app/src/lib/filtres.ts)) :
  - paramètre `av` : JSON des lignes ;
  - au-delà de 1 500 caractères, il est compressé (deflate brut, base64url, préfixe « z ») pour rester sous la limite de longueur des adresses : le thème entier modifié tient en environ 2 500 caractères ;
  - la décompression côté serveur est limitée à 256 Ko ;
  - une valeur illisible est ignorée et signalée.
  - `allowImportingTsExtensions` est activé dans `tsconfig.json`, pour que `filtres.ts` importe `avancee.ts` sous les tests `node --test`.
- **Ligne de source et exports** : la ligne de source des graphiques et les critères des exports PowerPoint et Excel indiquent la recherche avancée appliquée.
- **Bulle de la barre de recherche** : OR, guillemets, tiret d'exclusion, recherche par racine en français et en anglais, acronyme approché, renvoi à la recherche avancée pour choisir le champ ou chercher un mot exact.

## Décisions

- **D-43**, demandée par le porteur le 18/12/2026 : recherche avancée et transparence du thème versionné.
- **Recherche sémantique** : inscrite au parking lot, avec une proposition (voir le retour critique transmis au porteur).

## Sources consultées

Aucune nouvelle (requête versionnée S58 inchangée).

## Points ouverts / suite

- **Assistant** : il peut ensuite proposer des lignes de recherche avancée à valider ; il remplit aujourd'hui la barre de recherche.
- **Captures** à 1400 et 390 px : thème en lignes, saisie ET / SAUF, bulle des opérateurs.
