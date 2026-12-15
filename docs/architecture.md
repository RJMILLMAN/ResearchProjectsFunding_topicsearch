# Architecture

Statut : D-01 (base Neon), D-12 (plusieurs établissements) et D-13 (données brutes hors base) décidées le 08/12/2026 ([journal 0003](../journal/0003_2026-12-08_m1-1-schema-valide-et-cree-sur-neon-d-12-d-13.md)) ; D-02 et D-07 restent ouvertes dans [`todo-list.md`](../todo-list.md).

## Vue d'ensemble

```mermaid
flowchart LR
  subgraph Sources ouvertes
    S1[scanR API]:::l1
    S2[ANR_01 / ANR_02<br/>data.gouv.fr]:::l1
    S3[PCRI MESRE<br/>Horizon Europe, H2020, ERC, MSCA]:::l1
    S4[INCa, PHRC, DIM, HAL,<br/>OpenAIRE, CORDIS]:::l2
    S5[OpenAlex, Crossref,<br/>ADEME, ANRS, FEDER...]:::l3
  end
  subgraph Pipeline Python rpf
    R[raw<br/>réponses brutes datées]
    ST[staging<br/>schéma commun Parquet]
    D[dédoublonnage<br/>clés natives]
    L[rattachement<br/>labos / institutions / périmètres]
    T[topics<br/>embeddings locaux + KeyBERT]
  end
  REF[(Référentiels<br/>labos S56, RNSR, ROR,<br/>périmètres, financeurs)]
  DB[(PostgreSQL 18 Neon<br/>schéma db/schema.sql)]
  OBJ[(Archives brutes compressées<br/>versions GitHub, D-13)]
  APP[App Next.js sur Vercel<br/>tableau de bord, export PNG / PPT]
  UI[Interface conversationnelle<br/>M8, conditionnelle]

  S1 & S2 & S3 & S4 & S5 --> R --> ST --> D --> L --> DB
  R --> OBJ
  OBJ -. payload_uri .- DB
  REF --> L
  DB --> T --> DB
  DB --> APP
  DB -.-> UI
  classDef l1 fill:#DDEBF7
  classDef l2 fill:#E2EFDA
  classDef l3 fill:#FFF2CC
```

## Couches de données

| Couche | Emplacement | Versionnée dans git | Contenu |
|---|---|---|---|
| raw (travail) | `data/raw/<source_id>/<date>/` | Non | Réponses API et fichiers tels que téléchargés |
| raw (conservation, D-13) | Archives compressées jointes à une version (*release*) GitHub du dépôt : `repo://releases/brut-<source>-<exécution>/<source>-<fichier>.gz` (décision du 15/12/2026, `rpf archive`, M2.8 : colonnes nominatives des fichiers partenaires de l'ANR retirées, empreinte du fichier d'origine dans `archives.json`) ; plus tard, stockage S3 des serveurs de l'Université (`s3://`) | Non : les pièces jointes d'une version ne sont pas dans l'historique git (2 Go par fichier, au lieu de 100 Mo dans le dépôt) | Contenu brut des fichiers sources, référencé en base par `source_record.payload_uri` et son empreinte SHA-256 |
| staging | `data/staging/<source_id>.parquet` | Non | Enregistrements au schéma commun ([`pipeline/src/rpf/models.py`](../pipeline/src/rpf/models.py)) |
| core | PostgreSQL 18 (Neon, 1 Go en offre gratuite) | Non (schéma oui : [`db/schema.sql`](../db/schema.sql)) | Projets dédoublonnés, participations, provenance (empreintes et adresses), périmètres par établissement |
| marts | Vues SQL | Oui (dans le schéma) | Agrégats pour le tableau de bord |

## Choix techniques proposés

| Brique | Proposition | Raison | Décision |
|---|---|---|---|
| Pipeline | Python 3.11, httpx, pandas / pyarrow | Écosystème des sources (API JSON, CSV volumineux) | Acquis |
| Base | PostgreSQL 18 managé gratuit (Neon, Francfort) | Requêtes du tableau de bord et future interface conversationnelle | D-01 (décidée) |
| Données brutes | Archives compressées en pièces jointes de versions GitHub, écrites par l'ingestion GitHub Actions ; cible : stockage S3 des serveurs de l'Université | Stockage objet Neon écarté le 15/12/2026 (coût en volume) ; gratuit, daté, adressable, hors historique git | D-13 (décidée, précisée le 15/12/2026) |
| Plusieurs établissements | Code d'établissement dans toutes les clés de périmètre | Vocation nationale sans migration après chargement | D-12 (décidée) ; interface en M9 |
| Planification | GitHub Actions (cron) | Gratuit, journalisé, proche du code | M4 |
| Application | Next.js sur Vercel | Demande du porteur | D-02 (plan) |
| Graphiques et export PNG | Bibliothèque de graphiques avec export image côté client | Pas de serveur de rendu | M3 |
| Export PPT | Génération PPTX à partir du modèle institutionnel | Demande du porteur | D-08 |
| Topics | sentence-transformers + regroupement + KeyBERT, hors ligne | Budget nul, pas d'API LLM | M6 |
| Interface conversationnelle | À définir | Dépend d'un LLM (coût) | D-07 |

## Exécution des ingestions et secrets

Les ingestions tournent dans GitHub Actions ([`ingest.yml`](../.github/workflows/ingest.yml), lancement manuel depuis l'onglet Actions ; planification en M4.1). Le porteur n'utilise pas Claude Code : aucune ingestion ne dépend d'un poste ou d'une session ([journal 0019](../journal/0019_2026-12-15_ingestion-par-github-actions-secrets-et-archives-b.md)).

Secrets du dépôt (Settings, Secrets and variables, Actions), créés par le porteur ; GitHub les masque dans les journaux et ne les transmet pas aux exécutions déclenchées depuis une copie (*fork*) du dépôt :

| Secret | Valeur | Usage |
|---|---|---|
| `DATABASE_URL_UNPOOLED` | Chaîne de connexion **directe** à la branche Neon `production` (console Neon, bouton *Connect*, option *Connection pooling* désactivée) | Pipeline : écritures, transactions longues |
| `DATABASE_URL` | Même chaîne avec *Connection pooling* activé (hôte `-pooler`) | Contrôle |
| `DATABASE_URL_LECTURE` (Vercel seulement) | Chaîne mutualisée du rôle `rpf_app_lecture`, créé par la [migration 0002](../db/migrations/0002_m31_vues_application.sql), mot de passe fixé par le porteur dans l'éditeur SQL de Neon, à saisir dans la **valeur** de la variable (jamais dans son commentaire) | Application (M3) : `SELECT` sur les vues `app_*` seulement |
| `CONTACT_EMAIL` | Adresse de contact (facultatif) | En-tête de politesse des API OpenAlex et Crossref |

Contrôle : lancer le workflow « Ingestion » avec l'action `controle-connexion` ; les deux étapes « Contrôle de la connexion » doivent afficher `Connexion directe OK` et `Connexion mutualisée OK`, sans jamais montrer la chaîne.

## Ce que l'architecture exclut volontairement

- Pas d'appel aux MCP en production : ils servent à l'exploration ; le pipeline appelle les API directement pour rester reproductible.
- Pas d'écriture depuis l'application : elle lit la base en lecture seule.
- Pas de données brutes dans l'historique git : les archives compressées sont jointes à des versions GitHub (D-13).
- Pas de contenu brut dans la base : seulement l'empreinte et l'adresse du fichier.
