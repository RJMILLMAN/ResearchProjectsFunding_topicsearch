# 0056 · 2026-12-16 · D-32 : connexion fermée pendant le calcul des thèmes

- **Jalon / tâches** : M3 (thèmes des projets, D-32)
- **Commit** : « D-32 : connexion fermée pendant le calcul des thèmes » (Journal: 0056)

## Contexte

La calibration (run 49676978861) a fini son calcul, en une quarantaine de minutes sur le processeur du runner, puis s'est arrêtée sur une erreur à la fermeture. La connexion à Neon était restée ouverte, dans une transaction inactive, pendant tout le calcul des plongements. Neon l'a coupée (`IdleInTransactionSessionTimeout`). Une écriture aurait échoué de la même façon.

## Réalisé

- [`cli.py`](../pipeline/src/rpf/cli.py) : `rpf themes openalex` lit les projets, ferme la connexion, calcule, puis rouvre une connexion seulement pour l'écriture.
- Résultats de la calibration, lus dans le journal du run :
  - 4 516 thèmes, 5 396 projets lus, 5 345 classables (51 textes de moins de 25 caractères) ;
  - meilleur score par projet : min 0,771, p10 0,835, p25 0,844, médiane 0,853, p75 0,862, p90 0,871, max 0,908 ;
  - l'échantillon de 40 projets montre un premier thème le plus souvent juste au-dessus de 0,845. Sous 0,84, des thèmes hors sujet apparaissent (« Educational Research », « International Student… »). Les rangs 2 à 5 sont plus fragiles que le rang 1.
- Tests : 106 passent, 6 sur 6 pour les thèmes avec la base locale.

## Décisions

Aucune. Le seuil reste à choisir par le porteur (D-32).

## Sources consultées

- [S63](../docs/sources.md#s63), [S64](../docs/sources.md#s64), [S65](../docs/sources.md#s65).

## Points ouverts / suite

- Seuil de D-32, migration 0007 en production, puis écriture des thèmes.
