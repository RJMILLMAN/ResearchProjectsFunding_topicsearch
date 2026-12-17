# Périmètres institutionnels et rattachement

Configuration : [`config/perimetres_tutelles.yaml`](../config/perimetres_tutelles.yaml) pour le périmètre chargé en base depuis le 17/12/2026 (périmètres par tutelles, section ci-dessous) ; [`config/perimetres.yaml`](../config/perimetres.yaml) garde le schéma des ensembles de S56, que la reconstruction utilise encore. Tables : `establishment`, `perimeter_scale`, `perimeter_node`, `org_perimeter` dans [`db/schema.sql`](../db/schema.sql).

## Plusieurs établissements (D-12)

Chaque établissement définit ses propres échelles et nœuds ; toutes les clés de périmètre incluent le code d'établissement ([journal 0003](../journal/0003_2026-12-08_m1-1-schema-valide-et-cree-sur-neon-d-12-d-13.md)). L'Université Paris-Saclay (`UPSACLAY`) est le premier établissement chargé ; ses échelles et nœuds sont décrits ci-dessous. Un même laboratoire peut figurer dans les périmètres de plusieurs établissements (UMR à tutelles multiples) : les chiffres d'un établissement ne mélangent jamais ceux d'un autre. L'interface qui permettra à un autre établissement de charger son référentiel (recherche d'institution ou fichier CSV) relève du jalon M9 de [`todo-list.md`](../todo-list.md).

## Échelles de l'Université Paris-Saclay

Depuis le 17/12/2026, les échelles chargées sont celles des périmètres par tutelles : **GE** (trois périmètres), **UA** (universités associées), **ENT** (établissements, organismes et facultés), **LABO**. Le tableau suivant décrit le schéma précédent (S56, puis D-41 variante A).


| Échelle | Nœuds |
|---|---|
| **GE** : grand établissement | Composantes du PE ; UMR organismes × UVSQ / UEVE ; Unités propres des organismes ; Unités propres UVSQ / UEVE ; Unités mixtes entre organismes ; Établissements-composantes |
| **PE** : composantes de l'établissement principal | Faculté de Droit-Économie-Gestion ; Faculté de Médecine ; Faculté de Pharmacie ; Faculté des Sciences ; Faculté des Sciences du Sport ; PE (ancienne signature Paris-Sud) ; PE (signature générique) |
| **ETAB** : établissements-composantes | AgroParisTech ; CentraleSupélec ; ENS Paris-Saclay ; Institut d'Optique Graduate School |
| **LABO** | Un nœud par structure RNSR du périmètre |

## Chaîne de rattachement

```
participation (nom brut + identifiants bruts publiés par la source)
   └─► organization  (résolution : RNSR > SIRET/SIREN > PIC > ROR > identifiant Paysage ; sinon file de revue)
          └─► org_perimeter ─► perimeter_node (par établissement ; pour UPSACLAY : LABO, puis PE / ETAB / GE)
```

1. **Structure de recherche résolue** (code RNSR présent dans le référentiel) : rattachement au nœud LABO, puis aux nœuds PE / ETAB / GE de ce labo.
2. **Institution résolue sans labo** (ex. participant CORDIS « Université Paris-Saclay », PIC 897067059) : rattachement au nœud institutionnel (PE signature générique, ETAB-xxx). Jamais à un labo.
3. **Non résolue** : `review_queue`, aucun rattachement.

## Référentiel des laboratoires de l'Université Paris-Saclay (M1.2, D-06)

### Table utilisée

Décision du porteur du 08/12/2026 (D-06) : la source de vérité des laboratoires et de leurs rattachements aux établissements est la **version consolidée de la table des laboratoires du projet OpenAlex-PartenairePrive** ([source S56](sources.md#s56)).

| Élément | Valeur |
|---|---|
| Dépôt | `RJMILLMAN/OpenAlex-PartenairePrive` (privé) |
| Table | [`data/export/cdp/laboratoires.csv`](https://github.com/RJMILLMAN/OpenAlex-PartenairePrive/blob/main/data/export/cdp/laboratoires.csv) |
| Version | export du 25/11/2026, lu au commit `2d56681` du 04/12/2026 |
| Contrôle | 75 594 octets, SHA-256 `94d1a7b8195bdc9bd3a3c3a415b51f7d2b38d7b3d4bf5a57376d59c447373578` (vérifié à chaque lecture) |
| Contenu | 259 laboratoires de la liste corrigée : `rnsr`, `libelle_court`, `libelle_rnsr`, `type_rnsr`, `tutelle_principale`, `tutelles_perimetre`, `autres_tutelles`, `graduate_schools`, `federations`, `openalex_id`, `ror_openalex`, `ville_openalex`, `validation_direv_2026_11_19`, `type_valide_direv` (dictionnaire : [`data/export/Dictionnaire.md`](https://github.com/RJMILLMAN/OpenAlex-PartenairePrive/blob/main/data/export/Dictionnaire.md)) |
| Colonnes lues | `rnsr`, `libelle_court`, `libelle_rnsr`, `type_rnsr`, `tutelles_perimetre` (« Nom (nature, rôle, début-) », natures EPE, UNIV, GE, organisme), `validation_direv_2026_11_19` |
| Complément | Tutelles RNSR des structures sans tutelle dans S56 : [`config/referentiels/upsaclay_tutelles_rnsr_complement.csv`](../config/referentiels/upsaclay_tutelles_rnsr_complement.csv) (voir ci-dessous) |

Ce dépôt étant public et la source privée, la table **n'est pas recopiée ici** : elle est lue depuis un clone local du dépôt source. Commande ([`pipeline/src/rpf/link/referentiel.py`](../pipeline/src/rpf/link/referentiel.py)) :

```bash
rpf referentiel perimetre --source <clone>/data/export/cdp/laboratoires.csv --sortie data/staging/perimetre_UPSACLAY.sql
```

Le script SQL produit (non versionné, `data/staging/`) est appliqué en une transaction ; le chargement du 08/12/2026 a été contrôlé par une empreinte MD5 calculée en base et localement ([journal 0009](../journal/0009_2026-12-08_m1-2-perimetre-upsaclay-charge-depuis-s56-d-06.md)), comme le complément du 09/12/2026 ([journal 0011](../journal/0011_2026-12-09_d-14-unites-uvsq-evry-et-structures-sans-tutelle.md)).

### Complément RNSR pour les structures sans tutelle (décision du 09/12/2026)

28 structures de S56 n'ont aucune tutelle du périmètre dans `tutelles_perimetre`, parce qu'elles sont absentes du référentiel CRISalid (17) ou y figurent sans participation de type tutelle (11). Décision du porteur du 09/12/2026 (D-14) : leurs tutelles sont lues au RNSR ([S48](sources.md#s48)) et le rattachement en découle.

| Élément | Valeur |
|---|---|
| Jeu lu | `fr-esr-structures-recherche-publiques-actives` (champs `sigles_des_tutelles`, `code_de_nature_de_tutelle`, `code_de_type_de_tutelle`), interrogé par RNSR le 09/12/2026 |
| Extrait versionné | [`config/referentiels/upsaclay_tutelles_rnsr_complement.csv`](../config/referentiels/upsaclay_tutelles_rnsr_complement.csv) : une ligne par structure et par tutelle, 51 lignes pour 26 structures (données ouvertes, Licence Ouverte) |
| Priorité | S56 d'abord ; le complément ne sert que si `tutelles_perimetre` est vide |
| Tutelles comptées | Type `TUTE` seulement ; les partenaires (`PART`) ne rattachent pas (IERP, SAJ, UE VS : Université Paris-Saclay partenaire ; ParMa : CNRS partenaire) |
| Correspondance des sigles | `U PARIS-SACLAY` → EPE ; `UVSQ`, `U EVRY` → université associée ; `AGROPARISTECH`, `CENTRALESUPELEC`, `ENS PARIS-SACLAY`, `IOGS` → établissement-composante ; `CEA`, `CNRS`, `IHES`, `INRAE`, `INRIA`, `INSERM`, `ONERA` → organisme ; tout autre sigle (ex. `Int Gust ROUSSY`) est hors périmètre et ignoré |
| Traçabilité | `org_perimeter.assigned_by = 'S48:2026-12-09'` pour les nœuds GE issus du complément ; le nœud LABO reste `S56:2026-11-25` |
| Absentes du jeu actif | QUACS et SRHI, fermées au RNSR (2025 et 2018) : nœud LABO seul, structure inactive, revue laissée ouverte |

Les écarts constatés sont transmis à l'équipe chargée des données CRISalid pour correction à la source ; quand CRISalid, puis S56, porteront ces tutelles, le complément deviendra sans objet (S56 prime).

### Règles d'affectation appliquées

| Nœud | Règle (d'après [`config/perimetres.yaml`](../config/perimetres.yaml)) | Structures |
|---|---|---|
| `LABO-<rnsr>` | Toute structure dont le RNSR est valide | 258 |
| `GE-COMPOSANTES-PE` | Tutelle Université Paris-Saclay (EPE), quel que soit son rôle (110 d'après S56, 22 d'après le complément RNSR) | 132 |
| `GE-UMR-UVSQ-UEVE` | Tutelle UVSQ ou Université d'Évry **et** au moins une tutelle organisme (31) ; s'y ajoutent, conservées à vérifier, les unités mixtes UVSQ / Évry dont le partenaire n'est pas un organisme du périmètre (4, décision du 08/12/2026) | 35 |
| `GE-UNITES-PROPRES-ORGANISMES` | Tutelles du périmètre toutes de nature organisme, structure non mixte (unité propre, équipe interne) (56 d'après S56, 4 d'après le complément RNSR) | 60 |
| `GE-UNITES-UVSQ-UEVE` | Type RNSR « Unité propre », seule tutelle du périmètre UVSQ ou Université d'Évry, sans organisme (nœud ajouté le 09/12/2026, D-14) | 23 |
| `GE-UMR-ORGANISMES` | Unité mixte dont les tutelles du périmètre sont toutes des organismes, sans université (nœud ajouté le 08/12/2026 : une unité partagée entre institutions du GE fait partie du GE) | 11 |
| `GE-ETAB-COMPOSANTES` et `ETAB-*` | Tutelle AgroParisTech (16), CentraleSupélec (14), ENS Paris-Saclay (17) ou Institut d'Optique (1) | 45 |
| `PE-FAC-*` | **Aucune** : ni la table S56 ni le référentiel CRISalid ([S57](sources.md#s57) : 18 graduate schools, 7 fédérations, aucune faculté) ne donnent la faculté de rattachement | 0 |
| `PE-SIGNATURE-*` | Sans objet pour une structure : nœuds réservés aux participations signées sans laboratoire | 0 |

Une structure peut relever de plusieurs nœuds. Aucune affectation n'est faite sans règle : les cas restants vont en file de revue (`review_queue`, type `perimetre_ambigu`). Après les décisions des 08 et 09/12/2026 (D-14, [journal 0010](../journal/0010_2026-12-08_d-14-premieres-decisions-du-porteur-appliquees.md), [journal 0011](../journal/0011_2026-12-09_d-14-unites-uvsq-evry-et-structures-sans-tutelle.md)) : 7 entrées ouvertes, 64 résolues ; 275 nœuds et 612 rattachements.

| Cas | Nombre | Exemples | État au 09/12/2026 |
|---|---|---|---|
| Unité mixte entre organismes, sans université | 11 | IPhT, LLB, NIMBE, LIDYL | **Résolu** : nœud `GE-UMR-ORGANISMES` |
| Validation DiReV du 19/11/2026 non close | 4 | détail interne | **Résolu** : la dernière validation DiReV fait foi (décision du 25/11/2026) ; « en attente » ne porte que sur le sigle au RNSR, « suppression validée » rend la structure inactive (`is_active = false`), rattachements conservés pour l'historique |
| Unité mixte (ou internationale) avec UVSQ ou Évry, partenaire hors organismes du périmètre | 4 | IMPROVE, LBEPS, LITEM, SOURCE | Ouvert : conservées dans `GE-UMR-UVSQ-UEVE`, à vérifier (élimination éventuelle dans un second temps) |
| Unité propre de l'UVSQ ou d'Évry, sans organisme | 23 | CEARC, CHCSC, DANTE, IBISC | **Résolu** le 09/12/2026 : rattachées au GE, nœud dédié `GE-UNITES-UVSQ-UEVE` (distinct de `GE-UMR-UVSQ-UEVE` pour garder visibles les unités sans organisme) |
| Aucune tutelle du périmètre dans la table | 28 | AVIZ, DATASHAPE, TAU, IHU SEPSIS | **Résolu** le 09/12/2026 pour 26 : tutelles lues au RNSR (complément ci-dessus), 22 dans `GE-COMPOSANTES-PE`, 4 dans `GE-UNITES-PROPRES-ORGANISMES` (IERP, SAJ, UE VS pour INRAE ; SGLS pour le CEA). Ouvert pour 2 (QUACS, SRHI) : fermées au RNSR, nœud LABO seul |
| RNSR absent (« A créer par le CEA ») : structure non chargée | 1 | TREATMIND | Ouvert : en attente de la création du RNSR |

Les dates de début des tutelles ne sont pas reportées sur les rattachements (`valid_from` vide) : elles concernent la tutelle, pas l'appartenance au périmètre.

### Institutions du périmètre (M1.4, 14/12/2026)

Référentiel versionné : [`config/referentiels/upsaclay_institutions.yaml`](../config/referentiels/upsaclay_institutions.yaml), chargé par `rpf referentiel institutions` ([`pipeline/src/rpf/link/institutions.py`](../pipeline/src/rpf/link/institutions.py), [journal 0015](../journal/0015_2026-12-14_m1-4-institutions-du-perimetre-chargees.md)). Seize institutions : l'EPE et ses deux prédécesseurs (ComUE Paris-Saclay, Université Paris-Sud), l'UVSQ et l'UEVE, les quatre établissements-composantes, les sept organismes nationaux partenaires. Clé : `siren:<SIREN>`.

| Identifiant | Source | Règle | Résultat |
|---|---|---|---|
| SIREN, Paysage | Paysage via scanR ([S49](sources.md#s49)) | Recherche par ROR ou par identifiant Paysage ; contrôle de la clé de Luhn | 16 sur 16 |
| ROR | Paysage, contrôlé dans le registre ROR ([S50](sources.md#s50)) | Nom et statut lus dans ROR ; un ROR partagé entre deux institutions n'est porté que par l'actuelle | 15 sur 16 (la ComUE partage celui de l'EPE) |
| PIC | OpenAIRE Graph ([S03](sources.md#s03)) et participants CORDIS Horizon Europe et H2020 ([S27](sources.md#s27)) | Deux lectures concordantes : fiche OpenAIRE liée au ROR et PIC enregistré dans CORDIS sous la TVA de l'institution (TVA française = SIREN) ; une seule lecture CORDIS par la TVA est admise et signalée ; sinon vide | 14 sur 16 : 10 par deux lectures, 4 par la seule lecture CORDIS (AgroParisTech, CEA, CNRS, Inserm) ; aucun PIC pour la ComUE et Paris-Sud |
| SIRET | Paysage | Non retenu : plusieurs SIRET par institution, siège non désigné | vide |

Le niveau de confiance de chaque identifiant est consigné dans le fichier (champ `provenance`). Relations (`organization_relation`, de l'enfant vers le parent) : ComUE et Paris-Sud `predecesseur` de l'EPE, UVSQ et UEVE `membre`, établissements-composantes `composante`. Rattachements (règle 2 de [`config/perimetres.yaml`](../config/perimetres.yaml)) : l'EPE à `PE-SIGNATURE-GENERIQUE` et `GE-COMPOSANTES-PE`, Paris-Sud à `PE-SIGNATURE-PARIS-SUD` et `GE-COMPOSANTES-PE`, chaque établissement-composante à son nœud `ETAB-*` et à `GE-ETAB-COMPOSANTES`. L'UVSQ, l'UEVE, les organismes et la ComUE n'ont pas de nœud institutionnel : une participation signée par eux sans laboratoire identifié part en file de revue. L'établissement `UPSACLAY` est relié à son entité juridique (`siren:130026024`).

### Validation provisoire et réalignement (14/12/2026)

Le porteur considère les périmètres chargés comme validés en l'état (D-14, [journal 0012](../journal/0012_2026-12-14_handoff-et-validation-provisoire-des-perimetres.md)). Ils seront réalignés sur le référentiel des structures de l'équipe AppliLabo / CRISalid dès sa réception (tâche M1.6 de [`todo-list.md`](../todo-list.md)), pour que les chiffres de ce projet soient comparables à ceux des autres analyses de l'Université. Écarts déjà relevés avec le recensement bibliométrique « handicap » du 10/12/2026 : référentiel de 484 unités contre 258 ici, unités propres UVSQ / UEVE exclues là-bas et rattachées au GE ici. Ils ne sont pas corrigés avant le réalignement.

### Périmètre iso : référentiel des unités (D-41, 16/12/2026)

Depuis le 16/12/2026, les laboratoires du périmètre viennent du référentiel des unités de l'analyse bibliométrique (S67, [catalogue](sources.md#s67)), une table interne non recopiée dans ce dépôt public, contrôlée par son empreinte SHA-256. Le porteur a retenu la variante A ([journal 0073](../journal/0073_2026-12-16_d-41-perimetre-iso-en-production-facultes-msca.md)). Les institutions (SIREN) ne changent pas.

Règles appliquées par `rpf referentiel iso` ([`referentiel_iso.py`](../pipeline/src/rpf/link/referentiel_iso.py)), jamais « au plus probable » :

- **Unité chargée** : rattachée par son RNSR à son nœud `LABO-*`.
  - **Ensembles du grand établissement** : selon la colonne `ensembles`.
  - **Faculté** : selon la colonne `faculte`, nœuds `PE-FAC-*`.
  - **Établissement-composante** : selon la colonne `etablissements_composantes`, nœuds `ETAB-*`.
- **Unités non chargées** :
  - « Hors GE », « hors périmètre » et les signatures d'institution ;
  - les unités propres UVSQ / UEVE (exclues, comme dans l'analyse bibliométrique) ;
  - les unités fermées.
- **Unité sans RNSR** : elle est rattachée au laboratoire du périmètre précédent qui porte exactement le même sigle, s'il est seul. Sinon, elle part en file de revue. Six unités sont dans ce cas (IDMIT, MIMOSA, NEXTIO, ONRECAP, S2CM, SGLS).
- **Lien de parenté** : le successeur RNSR (table des successions, D-31) d'une unité chargée, absent du référentiel, est rattaché au nœud de son prédécesseur. Quatre cas : LBPA, RaMo-IT, FTICR, CEPS.
- **Contradictions** :
  - deux lignes contradictoires pour un même RNSR, ou un ensemble « À déterminer » : rattachement au seul nœud `LABO-*` et file de revue ;
  - pour un RNSR en double, l'unité active l'emporte sur l'unité fermée.

Effet mesuré en production, comparé au périmètre précédent (S56) :

| Mesure | Avant | Après |
|---|---:|---:|
| Projets du grand établissement | 4 856 | 4 884 |
| Projets du grand établissement, 2022-2026 | 2 110 | 2 123 |
| Projets de la composante PE (facultés) | 542 | 2 973 |
| Nœuds de laboratoire | 258 | 229 |
| Handicap, grand établissement, 2022-2026 | 43 | 41 |

**Projets perdus (63)** : ceux qui ne tenaient au périmètre que par :
- une unité propre UVSQ / UEVE (IBISC, CHCSC, DYPAC…) ;
- une unité hors site (ABI, ILLS) ;
- l'ancien numéro de SOLEIL, fermé, qui figure aussi comme partenaire hors GE.

**Projets gagnés (91)** : surtout ceux du centre Inria de Saclay et du CES, unités que le référentiel range dans le grand établissement.

### Périmètres par tutelles (révision de D-41, 17/12/2026)

Définition de la Direction de la recherche et de la valorisation (S68, [catalogue](sources.md#s68)), validée par le porteur le 17/12/2026 ([journal 0074](../journal/0074_2026-12-17_perimetres-par-tutelles.md)). Elle remplace la variante A du 16/12/2026.

**Base** : les 258 structures du référentiel consolidé de départ (S56). Le référentiel des unités du 16/12/2026 (S67) ne sert plus qu'à la faculté et à l'établissement-composante (colonnes H et I), validés structure par structure par le porteur. Les établissements-composantes absents de S67 mais présents dans S56 sont gardés.

**Règle, appliquée en cascade** : un laboratoire entre dans un seul périmètre, selon ses tutelles au RNSR (S48, type « établissement tutelle » seulement, jamais « participant ») :

| Ordre | Périmètre | Tutelle | Nœud |
|---|---|---|---|
| 1 | Périmètre composantes | Université Paris-Saclay | `GE-PERIMETRE-COMPOSANTES`, détail par faculté (`PE-FAC-*`) |
| 2 | Établissements composantes | CentraleSupélec, ENS Paris-Saclay, AgroParisTech, IOGS | `GE-ETABLISSEMENTS-COMPOSANTES`, détail `ETAB-*` |
| 3 | Organismes de recherche partenaires | CEA, CNRS, IHES, INRAE, Inria, ONERA, Inserm | `GE-ORGANISMES-PARTENAIRES`, détail `ORG-*` |
| 4 | Universités associées (hors grand établissement) | UVSQ, Université d'Évry | `UA-UNIVERSITES-ASSOCIEES`, détail `UA-UVSQ`, `UA-UEVE` |

Le grand établissement est l'échelle **GE** (trois premiers périmètres) ; la vue « Grand établissement et universités partenaires » réunit **GE** et **UA**. Les deux exceptions signalées par la direction (CESP dans le périmètre composantes, GÉMAC dans les organismes) suivent déjà la cascade.

**Classement** : `rpf referentiel tutelles` ([`referentiel_tutelles.py`](../pipeline/src/rpf/link/referentiel_tutelles.py)) lit un fichier de classement interne (non versé, empreinte SHA-256 contrôlée) et écrit une transaction qui remplace tout le périmètre de l'établissement. Contrôles faits avant chargement :

- **Tutelles au RNSR** : 254 structures sur 258 sont parmi les structures actives du RNSR ; leur périmètre suit la cascade. CEPS et EPEE (absentes des structures actives) gardent leur rangement validé ; QUACS et SRHI, fermées et hors de tout périmètre, ne sont pas chargées.
- **Écarts avec le référentiel validé** : 18 structures, arbitrées par le porteur en faveur du RNSR. Onze changent de périmètre (BIOGER, EM2C et LAF : Organismes ; LCF et ICSN : Périmètre composantes ; CRD : Établissements composantes ; S2CM, SIMBIOTX, SODA, TRIBE et VIM : Organismes). Sept changent seulement de liste d'organismes (FG, IRIS, LAG, LAMBE, LIDYL, MUSCA, NIMBE).
- **Huit structures sans organisme connu** dans S67, résolues par le RNSR : SOLEIL (CNRS), IDMIT (CEA), CReFIX (Inserm, Inria, CEA), OSUPS-UAR (Périmètre composantes) ; HandiStart, LBEPS, LITEM et SOURCE (Universités associées : leurs autres tutelles ne sont pas dans la liste de la définition).
- **Successeurs** : les nouveaux numéros RNSR de LBPA et du CEPS comptent pour leur laboratoire.
- **Participations sans laboratoire** : l'Université Paris-Saclay (et ses prédécesseurs) dans le périmètre composantes ; chaque établissement-composante dans le sien ; l'UVSQ et l'Université d'Évry dans les universités associées.

| Périmètre (production, 17/12/2026) | Laboratoires | Projets |
|---|---:|---:|
| Grand établissement | 229 | 4 687 |
| Grand établissement et universités partenaires | 256 | 4 852 |
| Organismes de recherche partenaires | 96 | 1 341 |
| Établissements composantes | 4 | 486 |
| Périmètre composantes | 129 | 3 281 |

Empreinte du périmètre (requête `FINGERPRINT_SQL` du module) : `c90210bc062afc38f2224603a44f1ebb`, identique en local et en production. Les 12 cas de périmètre ambigu de la variante A sont soldés.

## Rattachement des participations (M2.6)

Mise en œuvre : [`pipeline/src/rpf/link/participations.py`](../pipeline/src/rpf/link/participations.py), `rpf link`, lancé par l'ingestion après le chargement ; idempotent. Décisions : D-21, D-25, D-26 ([journal 0034](journal/0034_2026-12-15_d-25-et-d-26-appliquees-aliasing-methode-crisalid.md)).

### Règles, dans l'ordre

| Cas | Traitement | `resolution_method` (confiance) |
|---|---|---|
| Identifiant exact d'une organisation du référentiel, lu dans les identifiants publiés par une des sources de la participation, dans l'ordre RNSR > SIREN > PIC > ROR > Paysage | Rattachement | `rnsr_exact`, `siren_exact`, `pic_exact`, `ror_exact`, `paysage_exact` (1) |
| RNSR d'une structure fermée, dont la chaîne des successeurs publiée par le RNSR (S48) mène à une organisation du référentiel (D-31, [`successions_rnsr.csv`](../config/referentiels/successions_rnsr.csv)) ; passe avant le SIREN | Rattachement au descendant le plus proche | `rnsr_successeur` (0,95) |
| Organisme national (CNRS, CEA, Inserm, INRAE, Inria, ONERA, IHES) reconnu sans laboratoire, par identifiant ou par alias (D-21, tous financeurs) | Pas de rattachement ; revue, motif `organisme_national_sans_laboratoire` | |
| Centre d'un organisme national sur le site (« CEA Saclay », « CNRS DR Île-de-France Sud », « INRAE Versailles-Saclay », « Inria Saclay »…), reconnu par alias (D-26) | Pas de rattachement ; revue, motif `organisme_national_centre_du_site`, compté à part | |
| Deux organisations différentes au même niveau d'identifiant | Pas de rattachement ; revue, motif `identifiants_contradictoires` | |
| Nom seul, présent dans la table d'alias comme établissement du site (D-26) | Rattachement automatique **à valider en V2** | `alias_auto` (0,9) |
| Même projet, même organisation rattachée, sources disjointes (scanR et le financeur, deux fichiers PCRI : D-33) | Fusion exacte : une seule participation comptée, rôle et montant de la source du financeur, à défaut montant de scanR plafonné à l'aide totale du projet ([`dedoublonnage.md`](dedoublonnage.md#4-participations)) | inchangée |
| Autre nom seul | Rien : hors périmètre, aucune proposition | |
| Rattachement manuel | Jamais modifié | `manuel` |

Un rattachement automatique (identifiant ou alias) qui ne tient plus est retiré ; une proposition ouverte dont la participation est rattachée ou a disparu est close (`resolu`) ; une proposition déjà faite n'est pas refaite.

### Établissements sans laboratoire (D-25)

Une participation résolue vers un établissement, sans laboratoire, se rattache au nœud institutionnel : PE-SIGNATURE-GENERIQUE pour l'Université Paris-Saclay et pour l'ex-ComUE (prédécesseur), PE-SIGNATURE-PARIS-SUD pour l'Université Paris-Sud, ETAB-* pour les établissements-composantes, et **GE-UNIVERSITES-ASSOCIEES** (nœud ajouté le 15/12/2026) pour l'UVSQ et l'Université d'Évry, visibles à part des laboratoires.

### Table d'alias (D-26)

[`config/referentiels/alias_noms.csv`](../config/referentiels/alias_noms.csv), construite par `rpf referentiel alias` ([`aliases.py`](../pipeline/src/rpf/link/aliases.py)) :

- **Méthode CRISalid.** Le consortium CRISalid ne publie pas de table d'alias pour ces noms, mais sa méthode est explicite : son registre d'organisations fusionne ROR et UAI et garde les variantes dans un champ `aliases` ([S62](sources.md#s62), [crisalid-org-registry](https://github.com/CRISalid-esr/crisalid-org-registry)). La table reprend cette méthode : noms du registre ROR ([S50](sources.md#s50) : nom d'affichage, libellés, alias, acronymes, lus le 15/12/2026), noms officiels et sigles du référentiel, et variantes fréquentes relevées dans le lot 1 ([`alias_noms_frequents.yaml`](../config/referentiels/alias_noms_frequents.yaml), 40 variantes, 5 noms écartés avec leur raison, par exemple « Établissement public de Paris-Saclay », l'aménageur, qui n'est pas l'université).
- **Normalisation** identique à la clé de participant (minuscules, sans accents ni ponctuation) ; alias de moins de 3 caractères écartés (« CS ») ; un alias qui désigne deux institutions est écarté, sauf si les variantes fréquentes tranchent.
- **Dernière appellation en date** (consigne du porteur) : un nom partagé va à l'entité la plus récente (« Université Paris-Saclay » : l'EPE, pas la ComUE) ; un ancien nom va à l'entité qui l'a porté (« Université Paris XI » : l'Université Paris-Sud, « ENS Cachan » : l'ENS Paris-Saclay, « Supélec » : CentraleSupélec) ; la colonne `appellation_retenue` donne le nom de l'entité active la plus récente (Université Paris-Sud → Université Paris-Saclay), pour l'affichage.
- **Statut** : `auto_v1_a_valider_v2`. Les alias sont appliqués sans validation humaine en V1 ; la validation est prévue en V2 (décision du porteur).

90 alias au 15/12/2026 : 43 d'établissements du site, 47 d'organismes nationaux (dont 20 centres du site).

### Chiffres à restituer (tableau de bord, page Méthode, diapositive de méthode du PPT)

Production, 15/12/2026, après le rattachement par succession (D-31) et la fusion exacte des participations répétées (D-33, migrations 0004 à 0006). Détail et reproduction : [rapport de couverture du lot 1](rapport-couverture-lot1.md).

| Indicateur | Valeur |
|---|---|
| Projets dans le périmètre UPSACLAY | **4 856** (ANR 4 115, Union européenne 582, DIM Île-de-France 145, INCa 11, ANSES 3) |
| Participations du périmètre, comptées une fois (D-33) | 6 201 (méthode la plus forte de chaque participation : RNSR 4 450, Paysage 891, succession RNSR 435, alias 303, SIREN 122) ; 815 participations répétées d'une source à l'autre, fusionnées |
| Aide reçue par le périmètre (D-04, D-33) | connue pour 5 736 participations sur 6 201 (92,5 %) ; 1 290 M€, dont 154 M€ repris de scanR pour 531 participations PIA / France 2030 sans montant publié par l'ANR ; 1 montant supérieur à l'aide totale du projet écarté |
| **Projets qui ne tiennent au périmètre que par un alias (à valider en V2)** | **171 (3,5 %)** |
| Projets qui ne tiennent au périmètre que par la succession d'un laboratoire fermé (D-31) | 314 (6,5 %) |
| Projets qui ne tiennent au périmètre que par l'UVSQ ou l'Université d'Évry sans laboratoire (D-25) | 109 |
| Centres d'organismes nationaux du site, à part (D-27) | 540 projets de plus |
| En revue, organisme national sans laboratoire (D-21) | 8 816 participations, non comptées |
| En revue, centre d'un organisme national sur le site (D-21, D-26) | 889 participations, non comptées |

Mesures antérieures : avant D-33, 7 016 participations et 1 631 M€ d'aide reçue, doubles comptes compris ([journal 0046](../journal/0046_2026-12-15_d-33-fusion-exacte-des-participations-repetees-d-3.md)) ; avant D-31, 4 542 projets, 177 par alias seul, 110 par l'UVSQ ou l'Université d'Évry seules ([journal 0034](../journal/0034_2026-12-15_d-25-et-d-26-appliquees-aliasing-methode-crisalid.md)).

## Identifiants de Paris-Saclay

Voir [`config/identifiants_paris_saclay.yaml`](../config/identifiants_paris_saclay.yaml). Attention : scanR / Paysage connaît deux entités (G2qA7 pour l'établissement actuel, dV766 pour l'ancienne ComUE) ; les deux doivent être interrogées.

## Points d'attention

- Les sommes par nœud **ne sont pas additives** : un projet porté par deux labos de facultés différentes compte dans chacune.
- Les rattachements sont datés (`valid_from`, `valid_to`) : un labo peut changer de faculté ou fusionner.
- Les participants des sources européennes sont des entités juridiques (tutelles : CNRS, CEA, Inserm, université), pas des labos ; le rattachement labo passe par scanR, HAL ou les codes unité.
