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
  OBJ[(Stockage objet S3<br/>Parquet bruts, D-13)]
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
| raw (conservation, D-13) | Stockage objet S3 : `s3://<bucket>/<source_id>/<run_id>/part-NNNN.parquet` (Neon aujourd'hui, serveurs de l'Université demain) ; repli : `repo://data/archives/...` | Non, sauf repli : archives compressées versées par lots (fichiers de moins de 100 Mo, limite GitHub) | Contenu brut des enregistrements, référencé en base par `source_record.payload_uri` |
| staging | `data/staging/<source_id>.parquet` | Non | Enregistrements au schéma commun ([`pipeline/src/rpf/models.py`](../pipeline/src/rpf/models.py)) |
| core | PostgreSQL 18 (Neon, 1 Go en offre gratuite) | Non (schéma oui : [`db/schema.sql`](../db/schema.sql)) | Projets dédoublonnés, participations, provenance (empreintes et adresses), périmètres par établissement |
| marts | Vues SQL | Oui (dans le schéma) | Agrégats pour le tableau de bord |

## Choix techniques proposés

| Brique | Proposition | Raison | Décision |
|---|---|---|---|
| Pipeline | Python 3.11, httpx, pandas / pyarrow | Écosystème des sources (API JSON, CSV volumineux) | Acquis |
| Base | PostgreSQL 18 managé gratuit (Neon, Francfort) | Requêtes du tableau de bord et future interface conversationnelle | D-01 (décidée) |
| Données brutes | Stockage objet compatible S3 (Neon en bêta), repli archives dans le dépôt | Plafond de 1 Go de la base ; adresses `s3://` portables vers un stockage S3 de l'Université sans redéveloppement | D-13 (décidée) |
| Plusieurs établissements | Code d'établissement dans toutes les clés de périmètre | Vocation nationale sans migration après chargement | D-12 (décidée) ; interface en M9 |
| Planification | GitHub Actions (cron) | Gratuit, journalisé, proche du code | M4 |
| Application | Next.js sur Vercel | Demande du porteur | D-02 (plan) |
| Graphiques et export PNG | Bibliothèque de graphiques avec export image côté client | Pas de serveur de rendu | M3 |
| Export PPT | Génération PPTX à partir du modèle institutionnel | Demande du porteur | D-08 |
| Topics | sentence-transformers + regroupement + KeyBERT, hors ligne | Budget nul, pas d'API LLM | M6 |
| Interface conversationnelle | À définir | Dépend d'un LLM (coût) | D-07 |

## Ce que l'architecture exclut volontairement

- Pas d'appel aux MCP en production : ils servent à l'exploration ; le pipeline appelle les API directement pour rester reproductible.
- Pas d'écriture depuis l'application : elle lit la base en lecture seule.
- Pas de données brutes en clair dans git ; en repli seulement (D-13), des archives compressées versées par lots et contrôlées.
- Pas de contenu brut dans la base : seulement l'empreinte et l'adresse du fichier.
