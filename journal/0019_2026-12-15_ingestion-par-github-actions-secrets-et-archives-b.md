# 0019 · 2026-12-15 · Ingestion par GitHub Actions : secrets et archives brutes

- **Jalon / tâches** : M2 (prérequis) ; M4.0 avancée en M2, M2.8 précisée ; D-13 précisée, D-03 commentée (voir [`../todo-list.md`](../todo-list.md))
- **Commit** : « Ingestion par GitHub Actions : secrets et archives brutes » (`Journal: 0019`)

## Contexte

Réponses du porteur du 15/12/2026 sur les prérequis de M2 ([journal 0018](0018_2026-12-14_m1-clos-d-05-et-d-18-appliquees-codes-anr-normalis.md)) :

1. pas de secret dans un environnement Claude Code (le porteur ne l'utilise pas) ; ingestion par GitHub Actions avec les secrets du dépôt, validée ; l'agent peut les créer s'il en a l'accès ;
2. stockage objet Neon pour les données brutes : plutôt non (coûteux en volume) ; sinon archives compressées sur GitHub ;
3. D-03 : point méthodologique important, à trancher plus tard, avec un test.

## Réalisé

- **Accès aux secrets** : le compte GitHub de l'agent a les droits d'administration sur le dépôt, mais le proxy de son environnement refuse le chemin des secrets Actions (`HTTP 403: Access to this GitHub Actions path is not permitted through this proxy`). L'agent ne peut donc ni créer ni lire les secrets ; la procédure est donnée au porteur. Aucune chaîne de connexion n'a été demandée, lue ni affichée.
- [`../.github/workflows/ingest.yml`](../.github/workflows/ingest.yml) : lancement manuel avec un choix d'action. `controle-connexion` (par défaut) vérifie les deux secrets par `rpf db check` (connexion directe) et `rpf db check --pooled` (mutualisée) sans rien écrire ; `ingestion` lance `rpf ingest --source …` (sans effet tant que les connecteurs n'existent pas). Permissions réduites à la lecture du dépôt ; l'écriture des versions viendra avec M2.8.
- **D-13 précisée** : stockage objet Neon écarté ; les fichiers sources bruts seront compressés et joints à des versions (*releases*) GitHub du dépôt par l'ingestion elle-même. Raison du choix des versions plutôt que de `data/archives/` : les pièces jointes ne gonflent pas l'historique git et acceptent 2 Go par fichier (contre 100 Mo dans le dépôt ; le classeur ANR_01 pèse déjà 48 Mo, son JSON 147 Mo). Le script PowerShell de versement par lots n'est plus nécessaire : l'ingestion tourne dans GitHub.
- **D-03** : laissée ouverte, à trancher après une comparaison des deux unités de compte sur les données réelles du lot 1 (M2.5).
- Documentation : [`../docs/architecture.md`](../docs/architecture.md) (couche brute, choix techniques, nouvelle section « Exécution des ingestions et secrets » avec la procédure), [`../CLAUDE.md`](../CLAUDE.md) (règles « Données » et « Ingestion »), [`../todo-list.md`](../todo-list.md) (D-03, D-13, M2.8, M4.0), [`../handoff.md`](../handoff.md).
- Aucune modification de code Python ni de base.

## Décisions

- **Porteur (15/12/2026)** : ingestion par GitHub Actions ; D-13 précisée (archives compressées sur GitHub, stockage Neon écarté) ; D-03 à trancher après un test.
- **Mise en œuvre proposée et appliquée** : archives jointes à des versions GitHub plutôt que versées dans l'historique git ; réversible si le porteur préfère `data/archives/`.

## Sources consultées

- Aucune source de données.

## Points ouverts / suite

- Le porteur crée les secrets `DATABASE_URL_UNPOOLED`, `DATABASE_URL` (et `CONTACT_EMAIL` s'il le souhaite), puis lance le workflow avec `controle-connexion`.
- M2.2 : connecteurs ANR_01 et ANR_02.
