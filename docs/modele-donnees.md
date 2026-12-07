# Modèle de données

Schéma SQL : [`db/schema.sql`](../db/schema.sql). Schéma de staging Python : [`pipeline/src/rpf/models.py`](../pipeline/src/rpf/models.py).

```mermaid
erDiagram
  funder ||--o{ funding_instrument : "propose"
  funder ||--o{ project : "finance"
  funding_instrument |o--o{ project : "dispositif"
  project ||--o{ participation : "a pour partenaires"
  organization |o--o{ participation : "résolue en"
  organization ||--o{ organization_relation : "tutelle / composante"
  organization ||--o{ org_perimeter : "rattachée à"
  perimeter_node ||--o{ org_perimeter : "regroupe"
  project ||--o{ source_record : "provenance"
  project ||--o{ project_topic : "thématiques"
  topic ||--o{ project_topic : ""
```

## Définitions

| Terme | Définition dans ce projet |
|---|---|
| **Projet** | Un financement identifié par un financeur et un code natif (`project_id = funder_id:grant_id_norm`). |
| **Participation** | La présence d'une organisation dans un projet, avec son rôle et, si publié, le montant qu'elle reçoit. |
| **Contrat** | À trancher (D-03) : projet distinct ou participation. Les deux comptes sont calculables. |
| **Dispositif** | L'instrument de financement (`funding_instrument`) : AAPG-PRC, JCJC, ERC-StG, MSCA-DN, LabEx, PHRC-N, DIM... |
| **Structure de recherche** | Une unité du RNSR (labo, UMR, UPR, équipe d'accueil). |
| **Institution** | Une entité juridique publique ou privée (université, organisme, établissement-composante, entreprise). |
| **Nœud de périmètre** | Un regroupement institutionnel défini dans [`config/perimetres.yaml`](../config/perimetres.yaml). |

## Correspondance avec les besoins du tableau de bord

| Besoin | Tables / vues |
|---|---|
| Par périmètre institutionnel | `mart_project_perimeter` |
| Nombre de contrats par financeur | `mart_funder_counts.n_projects` (+ comptage des participations selon D-03) |
| Nombre de dispositifs | `mart_funder_counts.n_instruments` |
| Thématiques des projets | `project.funder_classification` (nomenclatures des financeurs, D-11) |
| Topic analysis | `topic`, `project_topic` |
