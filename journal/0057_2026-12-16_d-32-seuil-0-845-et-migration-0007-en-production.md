# 0057 · 2026-12-16 · D-32 : seuil 0,845 et migration 0007 en production

- **Jalon / tâches** : M3 (thèmes des projets, D-32)
- **Commit** : « D-32 : seuil 0,845 et migration 0007 en production » (Journal: 0057)

## Contexte

Calibration de `multilingual-e5-small` terminée (journal 0056). Le porteur a validé le 16/12/2026 deux choix : le seuil proposé et la mise en production complète (migration, écriture, interface).

## Réalisé

- [`themes.yaml`](../config/themes.yaml) : `seuil: 0.845`, au plus 3 thèmes par projet. D'après la distribution, environ trois projets classables sur quatre reçoivent au moins un thème.
- Migration [`0007`](../db/migrations/0007_d32_themes_des_projets.sql) préparée sur une branche Neon temporaire puis vérifiée : colonnes ajoutées, vue `app_theme_projet` vide et lisible par `rpf_lecture_vues`. Elle a ensuite été appliquée sur `production`, et la branche temporaire a été supprimée.
- [`todo-list.md`](../todo-list.md) : D-32 complétée (seuil, migration).

## Décisions

- **D-32** (précision) : seuil 0,845 pour `multilingual-e5-small`, choisi par le porteur le 16/12/2026.

## Sources consultées

- [S63](../docs/sources.md#s63), [S64](../docs/sources.md#s64), [S65](../docs/sources.md#s65).

## Points ouverts / suite

- Action `themes` (écriture), puis publication de l'interface des thèmes (graphiques, fiche, exports).
