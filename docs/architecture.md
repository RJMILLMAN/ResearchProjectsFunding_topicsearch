# Architecture

Statut : proposition M0, à confirmer au fil des décisions D-01, D-02, D-07 de [`todo-list.md`](../todo-list.md).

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
  REF[(Référentiels<br/>CRAFT / RNSR, ROR,<br/>périmètres, financeurs)]
  DB[(PostgreSQL<br/>schéma db/schema.sql)]
  APP[App Next.js sur Vercel<br/>tableau de bord, export PNG / PPT]
  UI[Interface conversationnelle<br/>M8, conditionnelle]

  S1 & S2 & S3 & S4 & S5 --> R --> ST --> D --> L --> DB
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
| raw | `data/raw/<source_id>/<date>/` | Non | Réponses API et fichiers tels que téléchargés |
| staging | `data/staging/<source_id>.parquet` | Non | Enregistrements au schéma commun ([`pipeline/src/rpf/models.py`](../pipeline/src/rpf/models.py)) |
| core | PostgreSQL | Non (schéma oui : [`db/schema.sql`](../db/schema.sql)) | Projets dédoublonnés, participations, provenance |
| marts | Vues SQL | Oui (dans le schéma) | Agrégats pour le tableau de bord |

## Choix techniques proposés

| Brique | Proposition | Raison | Décision |
|---|---|---|---|
| Pipeline | Python 3.11, httpx, pandas / pyarrow | Écosystème des sources (API JSON, CSV volumineux) | Acquis |
| Base | PostgreSQL managé gratuit (Neon) | Requêtes du tableau de bord et future interface conversationnelle | D-01 |
| Planification | GitHub Actions (cron) | Gratuit, journalisé, proche du code | M4 |
| Application | Next.js sur Vercel | Demande du porteur | D-02 (plan) |
| Graphiques et export PNG | Bibliothèque de graphiques avec export image côté client | Pas de serveur de rendu | M3 |
| Export PPT | Génération PPTX à partir du modèle institutionnel | Demande du porteur | D-08 |
| Topics | sentence-transformers + regroupement + KeyBERT, hors ligne | Budget nul, pas d'API LLM | M6 |
| Interface conversationnelle | À définir | Dépend d'un LLM (coût) | D-07 |

## Ce que l'architecture exclut volontairement

- Pas d'appel aux MCP en production : ils servent à l'exploration ; le pipeline appelle les API directement pour rester reproductible.
- Pas d'écriture depuis l'application : elle lit la base en lecture seule.
- Pas de stockage de données brutes dans git.
