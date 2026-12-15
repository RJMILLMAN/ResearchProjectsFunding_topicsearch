# 0028 · 2026-12-15 · M2.4 chargement en base et archives brutes (M2.8)

- **Jalon / tâches** : M2.4 et M2.8 (code prêt, premier chargement réel à lancer) ; D-24 proposée ([`todo-list.md`](../todo-list.md))
- **Commit** : « M2.4 : chargement en base (migration, rpf load) et archives brutes (M2.8) ; D-24 proposée », pied `Journal: 0028`

## Contexte

Le porteur a demandé M2.4, le chargement des projets en base. Deux préalables avaient été relevés (journaux 0020 et 0023) :
- une migration du schéma ;
- l'adresse des fichiers bruts exigée par `source_record`, qui dépend de M2.8.

## Réalisé

- Migration [`db/migrations/0001_m24_chargement_projets.sql`](../db/migrations/0001_m24_chargement_projets.sql) :
  - colonnes `title_en`, `abstract_en`, `instrument_detail`, `primary_source` et `source_rank` dans `project` ;
  - `participant_key` et `source_rank` dans `participation` ;
  - la contrainte d'unicité porte désormais sur la clé de participant.
  - Essai sur une branche Neon temporaire : colonnes présentes, et deux CNRS homonymes d'un même projet coexistent. La migration est ensuite appliquée sur `production`, dont les tables de projets étaient vides.
  - [`db/schema.sql`](../db/schema.sql) est mis à jour.
- [`pipeline/src/rpf/load.py`](../pipeline/src/rpf/load.py) et `rpf load` chargent un dossier de staging en une transaction :
  - copie en tables temporaires, puis insertion avec mise à jour en cas de conflit ;
  - priorité des sources selon [`docs/dedoublonnage.md`](../docs/dedoublonnage.md#5-chargement-et-priorité-en-pratique) ;
  - provenance dans `participation_source`, retrait des participations qu'aucune source ne porte plus ;
  - une ligne `ingestion_run` avec les statistiques.
- [`pipeline/src/rpf/archive.py`](../pipeline/src/rpf/archive.py) et `rpf archive` (M2.8) préparent les archives compressées des fichiers bruts.
  - Les colonnes nominatives des fichiers partenaires de l'ANR sont retirées, puisque le dépôt est public.
  - `archives.json` donne l'empreinte de chaque fichier d'origine.
- [`ingest.yml`](../.github/workflows/ingest.yml) :
  - l'action `ingestion` enchaîne staging, archives jointes à une version GitHub `brut-<source>-<exécution>`, puis chargement ;
  - la source `lot-1` charge les sept sources dans l'ordre de priorité ;
  - permission `contents: write` pour créer la version.
- CI : un service PostgreSQL 18 permet aux tests de chargement de tourner (`TEST_DATABASE_URL`).
- Tests : [`test_load.py`](../pipeline/tests/test_load.py) ajoute 4 tests, qui couvrent la clé de participant, la priorité, les homonymes, la provenance, le rechargement, les archives et le filtre D-24. La suite compte 79 tests.
- Essai complet sur une base PostgreSQL 16 locale, avec les fichiers réels du lot 1 :
  - 91 170 projets et 449 255 participations ;
  - les 4 306 projets scanR rejoignent 4 147 projets existants par la clé native ;
  - 88 696 participations ont au moins deux sources ;
  - le rechargement de S09 ne crée ni doublon ni perte ;
  - durée de 4 à 13 s par source.

## Décisions

- **D-24 proposée** : ne charger que les projets européens qui comptent au moins un participant établi en France.
  - Volume : 14 320 projets sur 60 842.
  - Taille de base estimée : 337 Mo, contre 805 Mo sans filtre, pour une limite de 1 Go par branche relevée sur le projet Neon.
  - Ce défaut est appliqué dans le code ; `--tous-les-projets-ue` permet de revenir en arrière.
  - À valider avant de charger les sources européennes.

## Sources consultées

- Aucune nouvelle. Limite de taille relevée dans la description du projet Neon : `branch_logical_size_limit` = 1 Go, plan `free_v3`.

## Points ouverts / suite

- Premier chargement réel : action `ingestion`, source `lot-1`, lancée par le porteur, une fois D-24 tranchée.
  - On vérifiera ensuite la version GitHub des fichiers bruts, les comptes en base et la taille de la base.
- M2.5 : dédoublonnage par clé native, déjà assuré par le chargement. Restent la file `doublon_probable` et le jeu de test figé.
- M2.6 : rattachement aux organisations et file de revue, avec D-21.
- Accès de l'application en lecture seule, avec M3.
