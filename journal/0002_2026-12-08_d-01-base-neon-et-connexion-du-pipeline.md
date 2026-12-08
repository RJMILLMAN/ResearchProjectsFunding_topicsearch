# 0002 · 2026-12-08 · D-01 : base Neon et connexion du pipeline

- **Jalon / tâches** : décision D-01 ; préparation de M1.1 (voir [`../todo-list.md`](../todo-list.md))
- **Commit** : « D-01 tranchée (Neon) et connexion du pipeline à la base » (`Journal: 0002`)

## Contexte

Le porteur a comparé PostgreSQL managé (Neon) et Neo4j (AuraDB Free) pour héberger la base, puis a créé un compte et un projet Neon (offre Free, région AWS Europe Central 1, Francfort). Il a demandé de lier le dépôt au projet avec la CLI Neon et de brancher les chaînes de connexion dans le code, sans jamais les afficher.

## Réalisé

- `neon init` : dépôt lié au projet et à la branche `production` (fichier `.neon`, non versionné, ajouté à [`../.gitignore`](../.gitignore)) ; politique de branches [`../neon.ts`](../neon.ts) ; dépendances `@neon/config` et `@neon/env` ([`../package.json`](../package.json)). Plugin Neon pour Claude Code installé dans l'environnement de travail (hors dépôt).
- Module [`../pipeline/src/rpf/db.py`](../pipeline/src/rpf/db.py) : lecture de `DATABASE_URL` (connexion mutualisée, hôte `-pooler`) et `DATABASE_URL_UNPOOLED` (connexion directe) depuis l'environnement ou `.env.local` (écrit par `neon env pull`), sans écraser les variables existantes. Le pipeline utilise la connexion directe (DDL, `COPY`, transactions longues), comme le recommande la documentation Neon ; l'application utilisera la connexion mutualisée en lecture seule (M3). Toute chaîne de connexion est masquée dans les messages d'erreur (`redact`).
- Commande `rpf db check` ([`../pipeline/src/rpf/cli.py`](../pipeline/src/rpf/cli.py)) : teste la connexion et affiche base, rôle et version de PostgreSQL, jamais la chaîne.
- Tests [`../pipeline/tests/test_db.py`](../pipeline/tests/test_db.py) (5 tests, sans réseau) : priorité de la connexion directe, repli, lecture de `.env.local`, masquage. 25 tests au total, tous verts ; `ruff check` propre.
- [`../.env.example`](../.env.example) : ajout de `DATABASE_URL_UNPOOLED` et du mode d'emploi `neon env pull`. [`../.github/workflows/ingest.yml`](../.github/workflows/ingest.yml) : secret `DATABASE_URL_UNPOOLED` transmis au job.
- [`../CLAUDE.md`](../CLAUDE.md) : commandes `rpf db check` et `neon env pull` ; règle de non-affichage des chaînes de connexion.

## Décisions

- **D-01 tranchée par le porteur** : Neon Free (Postgres), région AWS Europe Central 1 (Francfort), branche `production`.
- Motifs (comparaison du 08/12/2026) : AuraDB Free est plafonnée à 200 000 nœuds, 400 000 relations et 1 Go, et se met en pause après 3 jours d'inactivité (reprise manuelle), ce qui ne tient ni le volume visé (de l'ordre de 2 à 4 millions de relations à l'échelle nationale) ni un outil en ligne. Neon Free : 1 Go et 100 CU-heures par projet et par mois, mise en veille automatique après 5 minutes et reprise automatique ; schéma relationnel déjà rédigé ([`../db/schema.sql`](../db/schema.sql)). Une projection en graphe (Neo4j) reste possible plus tard, à partir de PostgreSQL ; l'idée de vue « réseau de collaborations » est déjà au parking lot.

## Sources consultées

Documentation technique (outils, pas des sources de données) :

- Neon, offre Free : <https://neon.com/faqs/free-plan-limits-and-quotas>
- Neon, connexions mutualisées et directes : <https://neon.com/docs/connect/connection-pooling>
- Neo4j AuraDB, quotas : <https://neo4j.com/docs/aura/quotas-and-limits/>
- Neo4j AuraDB Free (mise en pause) : <https://neo4j.com/free-graph-database/>

## Points ouverts / suite

- **Accès à la base depuis l'environnement de travail** : par le connecteur Neon (MCP), sans chaîne de connexion. Vérifié le 08/12/2026 : projet `fr-research-funding-db`, branche `production` (branche par défaut), base `neondb`, PostgreSQL 18.7, vide. La CLI Neon n'est pas authentifiée dans le cloud (la clé d'API déclarée en secret réseau est refusée, réponse 401) ; le porteur garde le secret, il est ignoré.
- **Protocole M1.1 validé par le porteur** : migration appliquée d'abord sur une branche Neon temporaire, vérifiée, puis reportée sur `production` ; rien n'est appliqué sans accord sur la revue du schéma.
- **`.env.local`** : placeholder local aux valeurs vides (non versionné). **Rappel M4.0** ajouté à [`../todo-list.md`](../todo-list.md) : secrets GitHub `DATABASE_URL` et `DATABASE_URL_UNPOOLED` et `neon env pull` sur le poste du porteur, avant toute ingestion automatique.
- **Volume** : le plafond de 1 Go impose de garder les données brutes (`source_record.payload`) hors de la base (Parquet), à trancher lors de la revue du schéma (M1.1).
- **Vocation nationale** évoquée lors du choix (chaque établissement charge son référentiel de structures) : non inscrite dans les jalons actuels, à porter au parking lot ou à promouvoir par une décision.
- **Prochaine étape** : revue de [`../db/schema.sql`](../db/schema.sql) par le porteur, puis migration sur une branche Neon temporaire, vérification et report sur `production` par le connecteur Neon (M1.1).
