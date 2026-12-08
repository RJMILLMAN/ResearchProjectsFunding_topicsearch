# Application : tableau de bord (Next.js sur Vercel)

Statut : **non initialisée**. En attendant M3.1, Vercel publie une page d'attente statique ([`placeholder/index.html`](placeholder/index.html)), configurée dans [`../vercel.json`](../vercel.json) : sans application, le préréglage « Python » détecté par Vercel faisait échouer chaque build. Démarre au jalon M3 de [`todo-list.md`](../todo-list.md), après M2 et la levée des décisions D-02 (plan Vercel) et D-09 (visibilité).

## Vues prévues (M3, lot 1 uniquement)

| Vue | Données | Jalon |
|---|---|---|
| Par périmètre institutionnel (GE / PE / ETAB / labo) | `mart_project_perimeter` | M3.2 |
| Financeurs : nombre de contrats par financeur, nombre de dispositifs | `mart_funder_counts` | M3.3 |
| Thématiques (nomenclatures des financeurs) | `project.funder_classification` | M3.4 |
| Topics | `topic`, `project_topic` | M6.3 |

Vues de référence du schéma : [`db/schema.sql`](../db/schema.sql). Définitions : [`docs/modele-donnees.md`](../docs/modele-donnees.md).

## Fonctions transverses

| Fonction | Jalon | Remarque |
|---|---|---|
| Export PNG de chaque graphique | M3.5 | Côté client |
| Sources et date de mise à jour sur chaque vue | M3.6 | Lues dans `ingestion_run` |
| Export PPT complet sur modèle institutionnel | M7 | Modèle à déposer dans [`templates/`](templates/README.md) (D-08) |
| Interface conversationnelle (« OpenUI ») + rapport PPT à façon | M8 | Conditionnelle, D-07 |

## Contraintes

- Lecture seule sur la base (rôle SQL dédié).
- Aucune clé d'API payante.
- Pas de données nominatives de chercheurs au-delà des sources (voir section 4 de [`todo-list.md`](../todo-list.md)).
