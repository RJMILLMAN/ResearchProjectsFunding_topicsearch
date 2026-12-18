# 0078 · 2026-12-18 · Documentation remise à jour et handoff du 18/12

- **Jalon / tâches** : M3.2, M3.7 (statut), parking lot (voir [`todo-list.md`](../todo-list.md))
- **Commit** : « Documentation remise à jour et handoff du 18/12 », pied « Journal: 0078 »

## Contexte

Le porteur a validé l'étape du journal 0077 (thème versionné lu dans la recherche avancée, bulle des opérateurs, formulaire de recherche avancée) et renvoyé la recherche sémantique au parking lot, sans action immédiate (ligne déjà inscrite par le journal 0077). Il a demandé une vérification de la pertinence des réponses, de la fraîcheur de la documentation GitHub, et un handoff pour une nouvelle session.

## Réalisé

- Vérification en production (lecture seule) : 44 648 projets, 296 500 participations, 707 Mo, dernière ingestion le 15/12/2026, 5 392 lignes dans `app_projet`, 93 lignes dans `app_requete_projet`, 0 libellé français de thème sur 4 516 (action `traduction` non lancée).
- [`handoff.md`](../handoff.md) réécrit en instantané du 18/12/2026 : périmètres par tutelles et leurs comptes, journaux 0074 à 0078, points de retour arrière, prochaines tâches, test handicap à jour (93 projets, 78 au grand établissement, 26 en confiance haute, 38 en 2022-2026), migration 0010, clés de cache, action `requetes`, D-41 révisée, D-42, D-43, bases locales, commandes, prompt de session.
- [`README.md`](../README.md) : statut (il annonçait encore « M1 en cours, aucune donnée »), définition des périmètres par tutelles, 68 sources, arborescence, licence des données (D-20).
- [`CLAUDE.md`](../CLAUDE.md) : commande `rpf referentiel tutelles`, fichier [`perimetres_tutelles.yaml`](../config/perimetres_tutelles.yaml) dans la carte du dépôt.
- [`docs/tableau-de-bord.md`](../docs/tableau-de-bord.md) : paramètre `perimetre` (codes par tutelles), paramètre `av`, menu Périmètre, recherche avancée (section 2 ter), graphique des périmètres institutionnels, visite guidée ; l'ancien « périmètre en deux temps » est retiré.
- [`docs/modele-donnees.md`](../docs/modele-donnees.md) : échelles GE, UA, ENT, LABO et vue `app_noeud_laboratoire`.
- [`docs/reconstruction.md`](../docs/reconstruction.md) : comptes par échelle datés du 16/12/2026 et note sur l'enchaînement à faire depuis les tutelles.
- [`app/README.md`](../app/README.md) : composants du menu Périmètre et de la recherche avancée, liste des paramètres de l'adresse.
- [`todo-list.md`](../todo-list.md) : date de révision, M3.2 (périmètres par tutelles), M3.7 (78 projets depuis le 17/12/2026), ligne de parking lot sur le contrôle des tutelles au RNSR.

## Décisions

Aucune. Validation par le porteur de l'étape D-43 (journal 0077).

## Sources consultées

Aucune source nouvelle.

## Points ouverts / suite

- M4.1 : première exécution planifiée le lundi 21/12/2026 à 03:17 UTC, à vérifier.
- Action `traduction` des libellés de thèmes : en attente de l'accord du porteur.
- Validation de M7.2 et de M3.2 à M3.4, M3.6 par le porteur.
