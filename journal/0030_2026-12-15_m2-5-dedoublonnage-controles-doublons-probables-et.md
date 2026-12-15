# 0030 · 2026-12-15 · M2.5 dédoublonnage : contrôles, doublons probables et jeu de test figé

- **Jalon / tâches** : M2.4 et M2.8 vérifiées sur le premier chargement réel ; M2.5 faite ([`todo-list.md`](../todo-list.md))
- **Commit** : « M2.5 : doublons probables en revue, jeu de test figé, correction des DOI CORDIS », pied `Journal: 0030`

## Contexte

Le porteur a lancé l'ingestion `lot-1` : exécution 49529016767, réussie en 6 min, sur le commit `d6c4776`. Il demande un contrôle du périmètre, puis la suite du plan.

Contrôle du périmètre :
- M2 reste le jalon actif, avec M3 en parallèle (D-23) ;
- dans l'ordre, la tâche suivante est M2.5 ;
- rien n'est fait hors jalon.

## Réalisé

- Contrôle du premier chargement réel, par le connecteur Neon et l'API REST GitHub :
  - 7 exécutions `success` dans `ingestion_run` ;
  - 44 648 projets, 296 500 participations, 54 016 enregistrements sources ;
  - 38 942 participations portées par au moins deux sources ;
  - base de 373 Mo sur 1 Go ;
  - filtre D-24 appliqué : 19 081 projets Horizon Europe et 27 442 projets Horizon 2020 sans participant en France sont écartés ;
  - version GitHub `brut-lot-1-49529016767` avec 22 fichiers. Les colonnes nominatives sont retirées des deux fichiers partenaires de l'ANR.
- Contrôles de dédoublonnage en base :
  - aucun DOI de projet partagé par deux projets ;
  - les 180 codes ANR à suffixe (ANR_02) sont des opérations distinctes publiées comme telles, à garder ;
  - un seul projet européen a scanR comme source retenue (EC:101201604) : il manque à la PCRI filtrée.
- **Anomalie corrigée** : 124 DOI de projet invalides, issus de CORDIS.
  - Cause : le résumé de CORDIS contient des points-virgules non protégés, ce qui décale les colonnes qui le suivent. Les colonnes lues avant lui (titre, dates, coût) sont justes.
  - Correction dans [`cordis.py`](../pipeline/src/rpf/connectors/cordis.py) : le DOI est cherché dans toute la ligne et retenu seulement s'il vaut `10.3030/<id>`.
  - [`load.py`](../pipeline/src/rpf/load.py) : la source retenue qui se recharge remplace désormais toutes ses valeurs, vides comprises, pour qu'une valeur erronée disparaisse.
  - Les DOI en base seront corrigés au prochain chargement `lot-1`.
- [`probable.py`](../pipeline/src/rpf/dedup/probable.py) et `rpf dedup` détectent les doublons probables : même financeur, même acronyme, même année, même titre normalisé.
  - Ils créent une ligne `doublon_probable` en revue, sans jamais fusionner.
  - La détection est idempotente et lancée par le workflow après chaque chargement.
  - Appliquée en production par le connecteur Neon : 10 groupes.
- Jeu de test figé [`test_dedup_cases.py`](../pipeline/tests/test_dedup_cases.py), avec [`fixtures/dedup_cas_reels.json`](../pipeline/tests/fixtures/dedup_cas_reels.json) : 10 enregistrements réels, sans donnée nominative, couvrant ANR (S09 et scanR), PIA (S10 et scanR), ERC (S29, S30 et scanR), des homonymes et un doublon probable. La suite compte 80 tests.

## Décisions

- Aucune décision D-xx. Changement de plan consigné : le test de D-03 passe de M2.5 à M2.7, parce qu'il demande des participations rattachées (M2.6).

## Sources consultées

- Aucune nouvelle.

## Points ouverts / suite

- Le porteur relance l'ingestion `lot-1` pour corriger les DOI. Elle détecte aussi les doublons probables.
- Prochaine tâche : M2.6, rattachement des participations aux structures et file de revue, avec le motif D-21.
