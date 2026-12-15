# 0032 · 2026-12-15 · M2.6 en production et normalisation des apostrophes

- **Jalon / tâches** : M2.6 ([`todo-list.md`](../todo-list.md))
- **Commit** : « M2.6 en production ; apostrophes typographiques dans la normalisation des noms », pied `Journal: 0032`

## Contexte

La seconde ingestion `lot-1` du porteur (exécution 49531990857) tourne encore. Elle part du commit `cadc691`, qui ne lance pas encore `rpf link`. Pour avancer, le rattachement a été appliqué en production à partir des données du premier chargement.

## Réalisé

- [`load.py`](../pipeline/src/rpf/load.py) : `norm_text` traite les apostrophes typographiques comme des séparateurs.
  - Avant la correction, « Commissariat à l’énergie » donnait « lenergie » et ne correspondait plus à « L'ENERGIE » des fichiers ANR.
  - Un test couvre ce cas. La suite compte 83 tests.
- `rpf link` appliqué en production par le connecteur Neon, avec les mêmes requêtes que le module, paramètres inclus :
  - 5 717 participations rattachées : 4 512 par RNSR, 123 par SIREN, 1 082 par Paysage ;
  - **4 266 projets dans le périmètre** : ANR 3 577, Union européenne 534, DIM Île-de-France 145, INCa 8, ANSES 2 ;
  - en revue : 8 539 participations d'organismes nationaux sans laboratoire (D-21) et 467 noms identiques à un établissement du site.
- Mesures reportées dans [`docs/perimetres.md`](../docs/perimetres.md#rattachement-des-participations-m26).

## Décisions

- Aucune. D-25 et D-26 restent proposées.

## Sources consultées

- Aucune.

## Points ouverts / suite

- La seconde ingestion : vérifier son résultat. Les prochaines exécutions lancent `rpf link` d'elles-mêmes.
- M2.7.
