# 0003 · 2026-12-08 · M1.1 : schéma validé et créé sur Neon (D-12, D-13)

- **Jalon / tâches** : M1.1 (cochée) ; ajout de M2.8 et du jalon M9 ; décisions D-12 et D-13 (voir [`../todo-list.md`](../todo-list.md))
- **Commit** : « M1.1 : schéma validé et créé sur Neon, plusieurs établissements (D-12), données brutes hors base (D-13) » (`Journal: 0003`)

## Contexte

Revue de [`../db/schema.sql`](../db/schema.sql) proposée au porteur le 08/12/2026, en trois volets : corrections techniques (A1 à A5), données brutes hors de la base (plafond de 1 Go de l'offre Neon Free), identifiant d'établissement dans les périmètres (vocation nationale). Le porteur a validé l'ensemble, ainsi que le protocole de migration (branche Neon temporaire, vérification, report sur `production`). Il a aussi demandé de travailler désormais directement sur `main` : la branche `neon-d01-connexion` (journal [0002](0002_2026-12-08_d-01-base-neon-et-connexion-du-pipeline.md)) a été fusionnée en avance rapide.

## Réalisé

- [`../db/schema.sql`](../db/schema.sql) réécrit (PostgreSQL 18) :
  - **A1** unicité `nulls not distinct (project_id, raw_name, role)` sur `participation` ;
  - **A2** table `participation_source` (quelle source déclare quelle participation) et vue `mart_participation_sources` (nombre et liste des sources, lisible depuis l'application) ;
  - **A3** clé étrangère `source_record.run_id` vers `ingestion_run` (table déplacée dans la section provenance) ;
  - **A4** dix index : identifiants d'`organization` (SIREN, ROR, PIC, Paysage), `participation(org_id)`, `org_perimeter` (nœud, organisation), `source_record` (projet, exécution), `participation_source` ;
  - **A5** en-tête aligné sur PostgreSQL 18 (Neon) ;
  - **D-13** `source_record.payload` supprimé, remplacé par `payload_uri` (obligatoire, `s3://` ou `repo://`) ; `payload_hash` conservé ;
  - **D-12** tables `establishment` et `perimeter_scale` ; code d'établissement dans les clés de `perimeter_node` et `org_perimeter` ; vues `mart_project_perimeter` et `mart_funder_counts` ventilées par établissement. Pas de valeur par défaut pour le code d'établissement : chaque chargement doit le nommer (écart volontaire par rapport à la proposition « Paris-Saclay par défaut », pour éviter qu'un chargement d'un autre établissement ne tombe par erreur dans le périmètre de Paris-Saclay).
- **Migration sur Neon** (connecteur MCP, sans chaîne de connexion) : appliquée sur la branche temporaire `br-curly-sunset-bg6g08mb`, vérifiée, reportée sur `production` (`br-wandering-cake-bgj6kx7p`), branche temporaire supprimée. Résultat en production : 16 tables, 3 vues, 21 clés étrangères, aucune ligne.
- Configuration : [`../config/perimetres.yaml`](../config/perimetres.yaml) déclare l'établissement `UPSACLAY` (ROR 03xjwb503).
- Documentation : [`../docs/modele-donnees.md`](../docs/modele-donnees.md) (diagramme, définitions, contraintes vérifiées), [`../docs/perimetres.md`](../docs/perimetres.md) (plusieurs établissements), [`../docs/architecture.md`](../docs/architecture.md) (couche de conservation des données brutes, décisions), [`../docs/dedoublonnage.md`](../docs/dedoublonnage.md) (valeurs écartées consultables dans le fichier brut), [`../README.md`](../README.md), [`../CLAUDE.md`](../CLAUDE.md) (vocation nationale, travail sur `main`, protocole de migration, règle des données brutes).
- [`../todo-list.md`](../todo-list.md) : D-12 et D-13 décidées, M1.1 cochée, Definition of Done de M1 complétée (établissement et échelles), nouvelle tâche M2.8 (écriture des données brutes), nouveau jalon M9 (plusieurs établissements).

## Vérifications faites

Sur la branche temporaire, avec des données fictives non reportées en production :

- un labo rattaché à deux établissements apparaît dans les vues de chacun, sans mélange (`mart_project_perimeter`, `mart_funder_counts`) ;
- `mart_participation_sources` renvoie 2 sources (S01, S09) pour une participation déclarée par deux enregistrements ;
- refus attendus : doublon de participation sans rôle (23505), adresse brute en `https://` (23514), nœud d'un autre établissement (23503), code d'établissement invalide (23514), exécution inexistante (23503).

Le stockage objet Neon est actif sur `production` (compatible S3, adressage par chemin, région eu-central-1), sans bucket à ce jour.

## Décisions

- **D-12 (porteur)** : vocation nationale, chaque établissement définit son périmètre. Code d'établissement dans le schéma dès maintenant ; une migration après chargement est exclue. Interface prévue en M9 : recherche rapide d'une institution (organisations scanR / Paysage, [S49](../docs/sources.md#s49)) ou chargement d'un fichier CSV / copier-coller sur le modèle de RawGraphs (<https://app.rawgraphs.io/>, <https://github.com/rawgraphs/rawgraphs-app>). En échange : rien n'est retiré, M9 vient après M7.
- **D-13 (porteur)** : données brutes hors base. Stockage objet S3 de Neon (bêta) en priorité, architecture portable vers un stockage S3 des serveurs de l'Université (POC appelé à y être déployé) ; repli : archives compressées versées par lots dans le dépôt par un script PowerShell contrôlé, sur le modèle du script de versement fourni par le porteur (projet OpenAlex-PartenairePrive : empreintes SHA-256, état du dépôt vérifié, un seul commit, envoi sur `main` sans `--force`, contrôle du distant).
- **Organisation du travail (porteur)** : commits directement sur `main`, sans branche de fonctionnalité.

## Sources consultées

Documentation technique (outils, pas des sources de données) :

- Neon, migrations sur branche : <https://neon.com/docs/introduction/branching>
- PostgreSQL 18, `UNIQUE NULLS NOT DISTINCT` : <https://www.postgresql.org/docs/18/sql-createtable.html>

## Points ouverts / suite

- **M1.2 à M1.5** : chargement de l'établissement `UPSACLAY`, de ses échelles et nœuds depuis [`../config/perimetres.yaml`](../config/perimetres.yaml), des financeurs, des institutions et des dispositifs ; M1.2 (laboratoires) reste bloquée par D-06.
- **M2.8** : prévoir des noms de variables propres au stockage Neon, car l'environnement cloud expose déjà des variables `AWS_*` sans lien avec Neon (risque de confusion d'identifiants).
- **Branche distante** `neon-d01-connexion` : fusionnée, laissée en place sur GitHub ; à supprimer si le porteur le souhaite.
- Rappel **M4.0** inchangé : secrets GitHub et `neon env pull` avant toute ingestion automatique.
