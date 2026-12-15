# Application : tableau de bord (Next.js sur Vercel)

Statut : **itération 1 en ligne** (M3, commencé en parallèle de M2 par D-23, 15/12/2026), à l'adresse publique https://projets-recherche-finances.vercel.app (D-09).

L'itération 1 ne lit pas encore la base : elle affiche les référentiels publics du dépôt (sources, financeurs, dispositifs), extraits dans [`data/referentiels.json`](data/referentiels.json) par [`../scripts/build_app_data.py`](../scripts/build_app_data.py). Un test ([`../pipeline/tests/test_app_data.py`](../pipeline/tests/test_app_data.py)) vérifie que ce fichier est à jour et ne contient aucune table privée (S56, S57). La connexion en lecture seule à la base arrive avec le chargement des projets (M2.4).

## Pages

| Page | Contenu | Jalon |
|---|---|---|
| `/` | Objet, état d'avancement, chiffres des référentiels, cas d'usage handicap | M3.1 |
| `/dispositifs` | Dispositifs par programme (ANR, PIA, Horizon 2020, Horizon Europe), recherche et filtre | aperçu de M3.3 |
| `/methode` | Périmètre, rattachement, organismes nationaux (D-21, proportions), compléments, période, limites | M3.6 |
| `/sources` | Sources, producteurs et licences (ODbL pour les données dérivées, D-20) | M3.6 |

## Vues prévues (M3, lot 1)

| Vue | Données | Jalon |
|---|---|---|
| Par périmètre institutionnel (GE / PE / ETAB / labo) | `mart_project_perimeter` | M3.2 |
| Financeurs : nombre de contrats par financeur, nombre de dispositifs | `mart_funder_counts` | M3.3 |
| Thématiques (nomenclatures des financeurs) | `project.funder_classification` | M3.4 |
| Topics | `topic`, `project_topic` | M6.3 |

## Développement

```bash
cd app && npm ci && npx next dev      # http://localhost:3000
python ../scripts/build_app_data.py    # après une modification des référentiels
```

Vercel : dossier racine `app`, préréglage Next.js (réglages du projet, 15/12/2026). La CI construit l'application à chaque push ([`../.github/workflows/ci.yml`](../.github/workflows/ci.yml)).

## Contraintes

- Lecture seule sur la base (rôle SQL dédié, à créer par le porteur au moment de M2.4 : l'agent ne manipule pas les mots de passe).
- Aucune clé d'API payante.
- Pas de données nominatives de chercheurs ; pas de table privée du périmètre.
- Modèle PowerPoint institutionnel : [`templates/`](templates/README.md) (D-08).
