# Modèle de données

Schéma SQL : [`db/schema.sql`](../db/schema.sql), appliqué sur Neon (PostgreSQL 18, branche `production`) le 08/12/2026 : 16 tables, 3 vues ([journal 0003](../journal/0003_2026-12-08_m1-1-schema-valide-et-cree-sur-neon-d-12-d-13.md)). Schéma de staging Python : [`pipeline/src/rpf/models.py`](../pipeline/src/rpf/models.py).

```mermaid
erDiagram
  funder ||--o{ funding_instrument : "propose"
  funder ||--o{ project : "finance"
  funding_instrument |o--o{ project : "dispositif"
  project ||--o{ participation : "a pour partenaires"
  organization |o--o{ participation : "résolue en"
  organization ||--o{ organization_relation : "tutelle / composante"
  organization ||--o{ org_perimeter : "rattachée à"
  establishment ||--o{ perimeter_scale : "définit ses échelles"
  establishment ||--o{ perimeter_node : "définit ses nœuds"
  perimeter_scale ||--o{ perimeter_node : "classe"
  perimeter_node ||--o{ org_perimeter : "regroupe"
  ingestion_run ||--o{ source_record : "collecte"
  project ||--o{ source_record : "provenance"
  participation ||--o{ participation_source : "déclarée par"
  source_record ||--o{ participation_source : ""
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
| **Établissement** | L'institution qui définit un périmètre (`establishment`, D-12). Code en majuscules, par exemple `UPSACLAY`. Aucune valeur par défaut : chaque chargement nomme son établissement. |
| **Échelle** | Un niveau de périmètre propre à un établissement (`perimeter_scale`) : pour Paris-Saclay GE, PE, ETAB, LABO. |
| **Nœud de périmètre** | Un regroupement institutionnel d'un établissement (`perimeter_node`), défini pour Paris-Saclay dans [`config/perimetres.yaml`](../config/perimetres.yaml). Un même labo peut appartenir aux périmètres de plusieurs établissements. |
| **Enregistrement source** | Un enregistrement tel que publié par une source (`source_record`). La base garde son empreinte (`payload_hash`) et l'adresse du fichier brut (`payload_uri`, `s3://` ou `repo://`), pas son contenu (D-13). |
| **Provenance d'une participation** | Les enregistrements sources qui la déclarent (`participation_source`), lisibles dans la vue `mart_participation_sources`. |

## Référentiel des financeurs (M1.3)

Source : [`config/financeurs.yaml`](../config/financeurs.yaml), chargé par `rpf referentiel financeurs` ([`pipeline/src/rpf/link/funders.py`](../pipeline/src/rpf/link/funders.py)) le 14/12/2026 ([journal 0014](../journal/0014_2026-12-14_m1-3-referentiel-des-financeurs-charge.md)).

- **Une ligne `funder` par financeur canonique**, c'est-à-dire par clé de dédoublonnage des projets ([`dedoublonnage.md`](dedoublonnage.md)) : 26 lignes sur les 33 entrées de la configuration.
- **Alias de programme (7)** : Horizon 2020, Horizon Europe, ERC (deux identifiants OpenAlex), MSCA, EIC pointent vers `EC` (même numérotation des conventions) ; le PIA / France 2030 opéré par l'ANR pointe vers `ANR`. Leurs identifiants OpenAlex, Crossref et ROR restent dans la configuration (champs `code` et `financeur_canonique`) pour reconnaître le financeur dans les sources ; ils deviendront des programmes de `funding_instrument` en M1.5. Les comptes « par financeur » ne sont ainsi jamais éclatés entre la Commission et ses programmes.
- **Colonnes** : `funder_id` = `code` ; `country` = `FR` pour un périmètre national, régional ou local, `EU` pour l'Union européenne ; `ror` sans le préfixe `https://ror.org/` ; champs vides de la configuration chargés à `null`.
- **Contrôle** : le script est un `insert ... on conflict do update` rejouable ; l'empreinte MD5 calculée en base (`FINGERPRINT_SQL`) est comparée à celle du code, affichée par la commande.

## Correspondance avec les besoins du tableau de bord

| Besoin | Tables / vues |
|---|---|
| Par périmètre institutionnel | `mart_project_perimeter` (par `establishment_code`) |
| Nombre de contrats par financeur | `mart_funder_counts.n_projects` (+ comptage des participations selon D-03) |
| Nombre de dispositifs | `mart_funder_counts.n_instruments` |
| Thématiques des projets | `project.funder_classification` (nomenclatures des financeurs, D-11) |
| Topic analysis | `topic`, `project_topic` |
| Contrôle de provenance (rapport de couverture, application) | `mart_participation_sources` : nombre et liste des sources de chaque participation |

## Contraintes vérifiées à la création (08/12/2026, branche temporaire)

| Contrainte | Effet |
|---|---|
| Unicité `nulls not distinct (project_id, raw_name, role)` sur `participation` | Deux participations identiques sans rôle sont refusées comme doublon |
| `payload_uri` commence par `s3://` ou `repo://` | Aucun enregistrement source sans adresse de fichier brut exploitable |
| Clé `(establishment_code, node_code)` vers `perimeter_node` | Impossible de rattacher une organisation au nœud d'un autre établissement |
| Format du code d'établissement | Majuscules, chiffres, `-` ou `_`, 2 à 32 caractères |
| `source_record.run_id` vers `ingestion_run` | Toute provenance renvoie à une exécution réelle |
