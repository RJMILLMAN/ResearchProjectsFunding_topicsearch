# 0029 · 2026-12-15 · D-24 validée et procédure de chargement complet

- **Jalon / tâches** : M2.4 ; D-24 décidée ; parking lot (chargement complet) ([`todo-list.md`](../todo-list.md))
- **Commit** : « D-24 validée ; option projets_ue et procédure de chargement complet », pied `Journal: 0029`

## Contexte

Le porteur a validé D-24 pour ce premier projet le 15/12/2026 : ne charger que les projets européens qui comptent au moins un participant en France. Il charge la base complète plus tard, avec une offre Neon payante, et demande une procédure précise et un script prêt. Il lance l'ingestion `lot-1` en parallèle.

## Réalisé

- [`ingest.yml`](../.github/workflows/ingest.yml) gagne l'entrée `projets_ue` : `france` par défaut, conformément à D-24, ou `tous`, qui passe `--tous-les-projets-ue` à `rpf load`. L'exécution déjà lancée par le porteur n'est pas touchée, puisqu'elle tourne sur le commit précédent.
- [`docs/chargement-complet.md`](../docs/chargement-complet.md) décrit :
  - les volumes comparés ;
  - la procédure : offre Neon, contrôle, lancement, vérifications, journal ;
  - l'équivalent en ligne de commande ;
  - le retour au filtre.
- D-24 est consignée ([`todo-list.md`](../todo-list.md), [`handoff.md`](../handoff.md)) et le chargement complet est inscrit au parking lot.

## Décisions

- **D-24 décidée** : projets européens avec au moins un participant en France ; base complète plus tard.

## Sources consultées

- Aucune.

## Points ouverts / suite

- Vérifier le premier chargement `lot-1` à la fin de l'exécution : version GitHub, comptes, taille, `ingestion_run`.
