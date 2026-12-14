# 0017 · 2026-12-14 · CI : dépendance openpyxl déclarée

- **Jalon / tâches** : M1.5 (correctif) (voir [`../todo-list.md`](../todo-list.md))
- **Commit** : « CI : dépendance openpyxl déclarée » (`Journal: 0017`)

## Contexte

Le commit de M1.5 ([journal 0016](0016_2026-12-14_m1-5-dispositifs-anr-et-horizon-europe-amorces.md)) a fait échouer la CI : [`../pipeline/src/rpf/link/instruments.py`](../pipeline/src/rpf/link/instruments.py) et ses tests lisent les classeurs ANR avec `openpyxl`, présent dans l'environnement de travail mais non déclaré dans le paquet.

## Réalisé

- `openpyxl>=3.1` ajouté aux dépendances de [`../pipeline/pyproject.toml`](../pipeline/pyproject.toml) (bibliothèque libre, aussi nécessaire à l'ingestion ANR en M2.2).
- Aucune modification de données ni de base.

## Décisions

- Aucune.

## Sources consultées

- Journal de la CI GitHub Actions du commit `51c5f01` (`ModuleNotFoundError: No module named 'openpyxl'`).

## Points ouverts / suite

- Aucun.
