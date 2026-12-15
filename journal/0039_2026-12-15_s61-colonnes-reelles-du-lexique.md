# 0039 · 2026-12-15 · S61 : colonnes réelles du lexique

- **Jalon / tâches** : M3.3, D-29 ([`todo-list.md`](../todo-list.md))
- **Commit** : « S61 : colonnes réelles du lexique », pied `Journal: 0039`

## Contexte

Première exécution de l'action `libelles-s61` du workflow d'ingestion (exécution 49567241336). Le lexique a été téléchargé, mais la lecture s'est arrêtée volontairement : la colonne du code n'était pas reconnue. Le message d'erreur liste les colonnes réelles : `cd_action_historique`, `action_nom`, `type_d_action`, `action_nom_long`.

## Réalisé

- [`libelles.py`](../pipeline/src/rpf/link/libelles.py) reconnaît le code (`cd_…`) et le nom court (`action_nom`, le nom long étant écarté). Le journal d'exécution affiche quelques exemples avec le nom long, pour comparer les deux.
- [`test_libelles.py`](../pipeline/tests/test_libelles.py) utilise les noms de colonnes réels.

## Décisions

- Aucune.

## Sources consultées

- Lexique des actions France 2030 (S61) : https://data.anr.fr/pages/fr-30-liste-actions/

## Points ouverts / suite

- Relancer `libelles-s61`, relire la table, la versionner et l'appliquer en base.
