# 0055 · 2026-12-15 · D-32 : taxonomie OpenAlex par pages numérotées

- **Jalon / tâches** : M3 (thèmes des projets, D-32)
- **Commit** : « D-32 : taxonomie OpenAlex par pages numérotées » (Journal: 0055)

## Contexte

La première exécution de `themes-calibration` (run 49676616752) a échoué au téléchargement de la taxonomie. OpenAlex a répondu `401 Unauthorized` à la deuxième page de la pagination par curseur. La première page, elle, passe sans clé.

## Réalisé

- [`topics.py`](../pipeline/src/rpf/topics.py) : pagination par pages numérotées (`per-page=200&page=N`), admise sans clé jusqu'à 10 000 résultats. Testée depuis la session : 23 pages, 4 516 thèmes, et le texte du premier thème est conforme à la méthode.
- Catalogue : adresse de S63 corrigée ([`sources.yaml`](../config/sources.yaml), [`sources.md`](../docs/sources.md), [`referentiels.json`](../app/data/referentiels.json)).
- 106 tests passent, Ruff sans erreur.

## Décisions

Aucune.

## Sources consultées

- [S63](../docs/sources.md#s63) : https://api.openalex.org/topics (pages 2 et 23 testées le 16/12/2026).

## Points ouverts / suite

- Relancer `themes-calibration`, proposer le seuil au porteur.
