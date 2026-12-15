# Application : tableau de bord (Next.js sur Vercel)

Statut : **tableau de bord en ligne** (M3, en parallèle de M2 par D-23), à l'adresse publique https://projets-recherche-finances.vercel.app (D-09). Conception : [`../docs/tableau-de-bord.md`](../docs/tableau-de-bord.md).

L'application lit la base en lecture seule (rôle `rpf_app_lecture`, vues `app_*` de la [migration 0002](../db/migrations/0002_m31_vues_application.sql), variable `DATABASE_URL_LECTURE`). Si la base ne répond pas, la page d'accueil affiche les référentiels publics du dépôt, extraits dans [`data/referentiels.json`](data/referentiels.json) par [`../scripts/build_app_data.py`](../scripts/build_app_data.py) avec la grammaire des questions ([`../config/questions.yaml`](../config/questions.yaml)). Un test ([`../pipeline/tests/test_app_data.py`](../pipeline/tests/test_app_data.py)) vérifie que ce fichier est à jour et ne contient aucune table privée (S56, S57).

## Pages

| Page | Contenu | Jalon |
|---|---|---|
| `/` | Tableau de bord : barre de filtres, chiffres clés (D-03, D-04), périmètre à 14 (D-27), années, financeurs, dispositifs, thématiques (D-11), nœuds et laboratoires, proportions de méthode, « Poser une question » | M3.2 à M3.4, M3.6 |
| `/projets` | Liste filtrée, paginée, recherche plein texte ; `/projets/export` : CSV | M3.7 |
| `/projets/[id]` | Fiche projet : organisations, rôles, aide, sources | M3 |
| `/dispositifs` | Référentiel des dispositifs par programme | M3.3 |
| `/methode` | Périmètre, rattachement, organismes nationaux (D-21, proportions), compléments, période, limites | M3.6 |
| `/sources` | Sources, producteurs et licences (ODbL pour les données dérivées, D-20) | M3.6 |

Tous les filtres sont dans l'adresse de la page (`perimetre`, `debut`, `fin`, `financeur`, `dispositif`, `type`, `role`, `q`, `page`) : [`src/lib/filtres.ts`](src/lib/filtres.ts), testé par [`src/lib/filtres.test.ts`](src/lib/filtres.test.ts).

## Développement

```bash
cd app && npm ci && npm test           # tests de la barre de filtres
DATABASE_URL_LECTURE=... npx next dev  # http://localhost:3000 ; sans la variable, accueil sur les référentiels
python ../scripts/build_app_data.py    # après une modification des référentiels ou de config/questions.yaml
```

Vercel : dossier racine `app`, préréglage Next.js (réglages du projet, 15/12/2026). La CI construit l'application à chaque push ([`../.github/workflows/ci.yml`](../.github/workflows/ci.yml)).

## Contraintes

- Lecture seule sur la base : rôle `rpf_app_lecture` créé par la migration, mot de passe fixé par le porteur (l'agent ne manipule pas les mots de passe) ; chaîne de connexion jamais affichée ni journalisée ([`src/lib/db.ts`](src/lib/db.ts)) ; requêtes paramétrées seulement.
- Aucune clé d'API payante.
- Pas de données nominatives de chercheurs ; pas de table privée du périmètre.
- Modèle PowerPoint institutionnel : [`templates/`](templates/README.md) (D-08).
