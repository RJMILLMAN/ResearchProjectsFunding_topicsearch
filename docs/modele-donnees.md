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
| **Échelle** | Un niveau de périmètre propre à un établissement (`perimeter_scale`) : pour Paris-Saclay, depuis le 17/12/2026, GE (trois périmètres du grand établissement), UA (universités associées), ENT (établissements, organismes et facultés), LABO ([`perimetres_tutelles.yaml`](../config/perimetres_tutelles.yaml)) ; auparavant GE, PE, ETAB, LABO. La vue `app_noeud_laboratoire` (migration 0010) donne les nœuds de chaque laboratoire. |
| **Nœud de périmètre** | Un regroupement institutionnel d'un établissement (`perimeter_node`), défini pour Paris-Saclay dans [`config/perimetres.yaml`](../config/perimetres.yaml). Un même labo peut appartenir aux périmètres de plusieurs établissements. |
| **Enregistrement source** | Un enregistrement tel que publié par une source (`source_record`). La base garde son empreinte (`payload_hash`) et l'adresse du fichier brut (`payload_uri`, `s3://` ou `repo://`), pas son contenu (D-13). |
| **Provenance d'une participation** | Les enregistrements sources qui la déclarent (`participation_source`), lisibles dans la vue `mart_participation_sources`. |
| **Participation fusionnée** | Une participation qui répète, d'une source à l'autre, la participation du même projet et de la même organisation rattachée (D-33). Elle pointe vers la participation gardée (`participation.merged_into`, [migration 0004](../db/migrations/0004_d33_fusion_participations.sql)) et sort des vues de l'application ; la fiche réunit ses sources à celles de la participation gardée. |

## Référentiel des financeurs (M1.3)

Source : [`config/financeurs.yaml`](../config/financeurs.yaml), chargé par `rpf referentiel financeurs` ([`pipeline/src/rpf/link/funders.py`](../pipeline/src/rpf/link/funders.py)) le 14/12/2026 ([journal 0014](../journal/0014_2026-12-14_m1-3-referentiel-des-financeurs-charge.md)).

- **Une ligne `funder` par financeur canonique**, c'est-à-dire par clé de dédoublonnage des projets ([`dedoublonnage.md`](dedoublonnage.md)) : 26 lignes sur les 33 entrées de la configuration.
- **Alias de programme (7)** : Horizon 2020, Horizon Europe, ERC (deux identifiants OpenAlex), MSCA, EIC pointent vers `EC` (même numérotation des conventions) ; le PIA / France 2030 opéré par l'ANR pointe vers `ANR`. Leurs identifiants OpenAlex, Crossref et ROR restent dans la configuration (champs `code` et `financeur_canonique`) pour reconnaître le financeur dans les sources ; ils deviendront des programmes de `funding_instrument` en M1.5. Les comptes « par financeur » ne sont ainsi jamais éclatés entre la Commission et ses programmes.
- **Colonnes** : `funder_id` = `code` ; `country` = `FR` pour un périmètre national, régional ou local, `EU` pour l'Union européenne ; `ror` sans le préfixe `https://ror.org/` ; champs vides de la configuration chargés à `null`.
- **Contrôle** : le script est un `insert ... on conflict do update` rejouable ; l'empreinte MD5 calculée en base (`FINGERPRINT_SQL`) est comparée à celle du code, affichée par la commande.

## Dispositifs (M1.5)

Référentiel versionné : [`config/referentiels/funding_instruments.csv`](../config/referentiels/funding_instruments.csv), construit par `rpf referentiel dispositifs --construire` à partir des fichiers sources, puis chargé par `rpf referentiel dispositifs` ([`pipeline/src/rpf/link/instruments.py`](../pipeline/src/rpf/link/instruments.py), [journal 0016](../journal/0016_2026-12-14_m1-5-dispositifs-anr-et-horizon-europe-amorces.md), [journal 0018](../journal/0018_2026-12-14_m1-clos-d-05-et-d-18-appliquees-codes-anr-normalis.md)). 559 dispositifs au 14/12/2026, 588 depuis le 15/12/2026 (parties Horizon 2020).

| Programme | Source | Codes | Règle |
|---|---|---|---|
| `ANR:DGDS` Appels à projets de l'ANR (DOS et DGDS) | ANR_01 ([S09](sources.md#s09)), colonne `Programme.Acronyme` | 345 | Un dispositif par code (`ANR:DGDS/AAPG2021`, `ANR:DGDS/ASTRID`...) ; aucun libellé dans la source, le code sert de libellé ; les codes qui ne diffèrent que par la casse sont fusionnés (voir ci-dessous) |
| `ANR:PIA` PIA et France 2030 opérés par l'ANR | ANR_02 ([S10](sources.md#s10)), colonne `Action.Titre.Francais` | 166 | Idem (`ANR:PIA/LABX`, `ANR:PIA/EQPX`...) ; le préfixe évite la collision du code `EMCO`, présent dans les deux fichiers |
| `EC:HE` Horizon Europe | CORDIS ([S27](sources.md#s27)), `project.csv` et `legalBasis.csv` | 15 parties, 29 types d'action | Une partie de programme par base légale (`HORIZON.1.1` ERC, `HORIZON.1.2` MSCA, `HORIZON.3.1` EIC..., libellé officiel) ; un type d'action (`fundingScheme`) sous la partie dont relèvent **tous** ses projets, sinon sous `EC:HE` (ainsi `HORIZON-RIA`, ou `HORIZON-TMA-MSCA-PF-EF`, dont 284 projets relèvent de la partie Widening) |
| `EC:H2020` Horizon 2020 | PCRI H2020 ([S29](sources.md#s29)), colonne `programme_code` | 29 parties | Une partie de programme par code (`EC:H2020/ERC`, `EC:H2020/MSCA`, `EC:H2020/HEALTH`...), libellé anglais publié par la source, ajoutées en M2.3 (`rpf referentiel dispositifs --pcri-h2020`) ; pas de type d'action (granularité de la PCRI) |

**Alias de programme** (M1.3) reliés à leur dispositif par le champ `dispositif` de [`config/financeurs.yaml`](../config/financeurs.yaml) : PIA vers `ANR:PIA`, Horizon 2020 vers `EC:H2020`, Horizon Europe vers `EC:HE`, ERC (Horizon Europe) vers `EC:HORIZON.1.1`, MSCA vers `EC:HORIZON.1.2`, EIC vers `EC:HORIZON.3.1`. L'alias ERC toutes périodes (FP7, H2020, Horizon Europe) reste sans dispositif : celui-ci se fixe projet par projet.

**Variantes de casse** (décision du porteur du 14/12/2026 : `LabCom` et `LABCOM` désignent le même appel) : les 11 paires de codes ANR_01 qui ne diffèrent que par la casse forment un seul dispositif, écrit comme dans le plus grand nombre de projets (`LabCom`, 334 projets) ; toutes les écritures sont gardées dans la colonne `variantes`, et `resolve_code` les reconnaît à l'ingestion. Le chargement retire de la base les codes ANR absorbés (une clé étrangère l'empêcherait si un projet y était déjà rattaché).

**Limites connues** : les codes ANR_01 restent propres à chaque édition (`AAPG2015` à `AAPG2026`, `Appel à projets générique` en 2014, `BLANC` de 2010 à 2012), et les variantes qui diffèrent par plus que la casse ne sont pas fusionnées (`E-Rare-2` et `E-RARE 2`, `ERA-NET` et `ERAnet`) ; l'instrument fin (PRC, JCJC, PRCE, PRCI) n'est pas publié dans ANR_01. Ces regroupements relèvent de l'affichage des dispositifs (M3.3, D-03).

## Staging ANR (M2.2)

Le connecteur [`pipeline/src/rpf/connectors/anr.py`](../pipeline/src/rpf/connectors/anr.py) produit un `ProjectRecord` par code de décision, avec ses partenaires ([`models.py`](../pipeline/src/rpf/models.py)). `rpf ingest --source S09` (ou `S10`) télécharge les fichiers « depuis 2010 » par l'API data.gouv, ou relit un dossier existant (`--depuis`), et écrit `data/staging/<source>/<date>/projects.jsonl.gz` et `rapport.json`, sans écrire en base. Les colonnes du responsable scientifique (nom, prénom, ORCID) ne sont jamais lues.

Mesures sur les fichiers du 02/12/2026 (ANR_01) et du 10/12/2026 (ANR_02) :

| | ANR_01 ([S09](sources.md#s09)) | ANR_02 ([S10](sources.md#s10)) |
|---|---|---|
| Projets retenus | 27 374 (2010-2026) | 2 795 (33 éditions 2006-2007 écartées, D-05) |
| Lignes de partenaires | 85 993, dont 47 210 avec un RNSR valide (21 codes RNSR mal formés écartés) | 17 100, sans RNSR ni montant |
| Titre et résumé anglais | 27 025 titres | aucun |
| Codes de dispositif non reconnus | 0 | 0 |
| Doublons « projet, nom, rôle » | 1 181 | 159 |

Deux conséquences pour le chargement (M2.4) : le titre et le résumé anglais demandent deux colonnes de plus dans `project` (la requête handicap porte sur les deux langues) ; la clé d'unicité de `participation` doit inclure le code partenaire de la source, sinon deux partenaires homonymes d'un même projet (deux unités CNRS, par exemple) se confondent. Les deux changements passeront par une migration sur branche temporaire.

**Complément AAPG** ([S60](sources.md#s60), D-19) : pour ANR_01, `rpf ingest --source S09` télécharge aussi les exports `aapg-projets` et `tutelles-aapg0` de data.anr.fr et les joint par code projet et code partenaire. Sur les fichiers du 15/12/2026 : 15 651 projets reçoivent leur instrument fin (`instrument_detail` : 8 356 PRC, 3 971 JCJC, 1 511 PRCE, 1 504 PRCI, 309 PRME) et leur comité (`funder_classification`) ; 38 805 partenaires reçoivent leurs tutelles hébergeante et gestionnaire. Aucun RNSR nouveau (identique sur 32 262 partenaires, 3 divergences, S09 gardé). L'édition AAPG 2026 n'y est pas encore. Les jeux sont sous ODbL : D-20 avant chargement en base. `--sans-complement` désactive la jointure.

Sur les seuls RNSR, 3 197 projets ANR_01 comptent au moins un laboratoire du périmètre UPSACLAY, dont 1 452 sur 2022-2026 : c'est une borne basse, avant le rattachement par nom (M2.6).

## Staging PCRI (M2.3)

Le connecteur [`pipeline/src/rpf/connectors/pcri.py`](../pipeline/src/rpf/connectors/pcri.py) lit l'export parquet de chaque jeu PCRI et produit un `ProjectRecord` par numéro de projet, avec tous ses participants (tous pays). `rpf ingest --source S28` (Horizon Europe), `S29` (Horizon 2020), `S30` (ERC), `S31` (MSCA).

| | S28 Horizon Europe | S29 Horizon 2020 | S30 ERC | S31 MSCA |
|---|---|---|---|---|
| Projets | 25 380 | 35 462 | 14 037 | 20 691 |
| Avec un participant français | 6 299 | 8 020 | 1 709 | 3 513 |
| Titre | tous | aucun | aucun | aucun |
| RNSR des participations françaises | 2 938 sur 13 250 | aucun | aucun | aucun |
| Dispositif non reconnu | 392 (missions, rattachées à `EC:HE`) | 0 | 0 | 0 |

Règles :
- le dispositif est la partie de programme : `EC:HORIZON.2.1` pour Horizon Europe, `EC:H2020/HEALTH` pour Horizon 2020 ; un code absent du référentiel rattache au programme et il est compté, sans correspondance devinée ;
- `instrument_detail` porte le type d'action (`RIA`, `MSCA/MSCA-IF`), le type de bourse ERC (`STG`, `COG`, `ADG`) ou le type d'action MSCA (`PF-EF`, `DN`) ;
- ERC et MSCA sont inclus dans S28 et S29 (mêmes numéros) : M2.5 les réunit par la clé native ;
- un participant identifié à un laboratoire (RNSR, Horizon Europe) prend le nom du laboratoire, l'organisme signataire passe en `managing_institution` ;
- les lignes identiques d'un même projet (même entité, même structure, même rôle) sont réunies et leurs montants additionnés (2 247 réunions sur les quatre jeux).

Constats pour la suite :
- **organismes nationaux** (D-21, décidée : aucun rattachement automatique, motif en `review_queue`, compte à part et restitué dans le tableau de bord et le PPT) : sans RNSR, une participation du CNRS ou du CEA ne dit pas si un laboratoire de Paris-Saclay est impliqué ; 2 167 projets Horizon Europe et 3 127 projets Horizon 2020 sont dans ce cas, contre 337 et 175 reliés à un établissement du site ou à un laboratoire du périmètre ;
- **titres et dates** (D-22, décidée) : la PCRI ne donne ni titre pour Horizon 2020, l'ERC et les MSCA, ni dates ; le complément CORDIS ([S27](sources.md#s27), `project.csv`) les ajoute sans remplacer une valeur de la PCRI : titres pour 35 387 projets Horizon 2020, 14 034 ERC et 20 648 MSCA ; dates pour 23 211 projets Horizon Europe (2 169 projets, surtout 2023-2026, absents de CORDIS au 27/11/2026) ; `rpf ingest --source S28` télécharge l'archive CORDIS nécessaire (`--complement`, `--sans-complement`) ;
- dans S29, l'Université Paris-Sud n'apparaît pas sous son nom : la PCRI semble la publier sous « Université Paris-Saclay » (86 projets). À contrôler en M2.7 contre CORDIS.

## Staging scanR (M2.1)

Le connecteur [`pipeline/src/rpf/connectors/scanr.py`](../pipeline/src/rpf/connectors/scanr.py) interroge l'index `scanr-projects` sur les structures du périmètre : RNSR des laboratoires, lus en base (la liste source est privée), et identifiants Paysage des établissements du site, sans les organismes nationaux (D-21). Pagination par `search_after`. Le champ `persons` (noms des porteurs) n'est jamais demandé à l'API. `rpf ingest --source S01` (option `--structures <csv>` hors de GitHub Actions).

Mesures du 15/12/2026 (268 structures) : 4 714 projets ; 244 écartés par la période D-05 (ANR avant 2010, Union européenne avant 2014) ; 164 écartés faute de financeur au référentiel (i-LAB, PIA hors ANR, Autres financements européens, i-PHD : parking lot) ; **4 306 retenus** : ANR 3 175, PIA ANR 410, Horizon Europe 387, Horizon 2020 175, DIM Île-de-France 145, INCa 11, ANSES 3. Participants : 29 854, dont 26 640 identifiés par scanR (RNSR ou Paysage). Tous les projets ANR retenus figurent dans ANR_01 (même code) : M2.5 les réunit.

Apport pour D-21 (chiffre corrigé le 15/12/2026, journal 0026) : scanR rattache à un laboratoire du périmètre 64 des 2 167 projets Horizon Europe qui n'avaient qu'un organisme national, et aucun des 3 127 projets Horizon 2020 dans ce cas. Les autres participations restent en revue, comptées à part.

## Chargement en base (M2.4)

Migration [`db/migrations/0001_m24_chargement_projets.sql`](../db/migrations/0001_m24_chargement_projets.sql), appliquée sur `production` le 15/12/2026 après essai sur une branche temporaire : `project.title_en`, `abstract_en`, `instrument_detail`, `primary_source`, `source_rank` ; `participation.participant_key`, `source_rank`, et contrainte d'unicité `(project_id, participant_key, role)`. Règles de priorité et de clé : [`dedoublonnage.md`](dedoublonnage.md#5-chargement-et-priorité-en-pratique).

Essai sur une base PostgreSQL locale avec tout le lot 1 (15/12/2026) : 91 170 projets et 449 255 participations sans filtre (805 Mo) ; avec le filtre proposé par D-24 (projets européens avec un participant en France), 44 648 projets et 296 501 participations (337 Mo), pour une limite de 1 Go par branche sur Neon Free. Rechargement d'une source : aucun doublon, aucune participation perdue.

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

## Vues de l'application (M3.1)

Migration [`db/migrations/0002_m31_vues_application.sql`](../db/migrations/0002_m31_vues_application.sql), appliquée sur `production` le 15/12/2026 après essai sur une branche temporaire ([journal 0035](../journal/0035_2026-12-15_m3-tableau-de-bord-dgsa-barre-de-filtres-vues-app-.md)) : dix vues `app_*` (participations du périmètre, centres du site, projets, participations et sources d'un projet, nœuds, financeurs, dispositifs, comptes de la revue, date de mise à jour), seules lisibles par le rôle `rpf_app_lecture`. Détail : [`tableau-de-bord.md`](tableau-de-bord.md#7-accès-aux-données).
