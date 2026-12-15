# 0042 · 2026-12-15 · D-31 table des successions RNSR versionnée

- **Jalon / tâches** : M2.6, M2.7, D-31 ([`todo-list.md`](../todo-list.md))
- **Commit** : « D-31 table des successions RNSR versionnée », pied `Journal: 0042`

## Contexte

L'action `successions-rnsr` (exécution 49572618005) a lu le répertoire complet du RNSR (S48) : 2 276 structures ont un successeur publié.

## Réalisé

- [`successions_rnsr.csv`](../config/referentiels/successions_rnsr.csv) : la table, versionnée telle qu'affichée dans le journal de l'exécution.
- Le RNSR publie parfois plusieurs successeurs séparés par « ; » (éclatement, successions successives) : 239 structures sont dans ce cas. Une succession n'est suivie que si elle désigne un seul successeur distinct ; sinon, aucun rattachement (jamais « au plus probable »). Fonctions `successeur_unique` et `ambigues` de [`successions.py`](../pipeline/src/rpf/link/successions.py), avec un test.
- 2 390 chaînes (structure fermée, descendant). C2N reçoit le LPN (198419310N) et l'IEF (199812947L), intégrés en 2017.

## Décisions

- Application de D-31. Précision de méthode : les successions à plusieurs successeurs ne sont pas suivies.

## Sources consultées

- Répertoire national des structures de recherche (S48) : https://www.data.gouv.fr/datasets/repertoire-national-des-structures-de-recherche-rnsr

## Points ouverts / suite

- Action `rattachement` en production, puis mesure de l'effet dans le rapport de couverture (M2.7).
