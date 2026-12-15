# Périmètres institutionnels et rattachement

Configuration : [`config/perimetres.yaml`](../config/perimetres.yaml). Tables : `establishment`, `perimeter_scale`, `perimeter_node`, `org_perimeter` dans [`db/schema.sql`](../db/schema.sql).

## Plusieurs établissements (D-12)

Chaque établissement définit ses propres échelles et nœuds ; toutes les clés de périmètre incluent le code d'établissement ([journal 0003](../journal/0003_2026-12-08_m1-1-schema-valide-et-cree-sur-neon-d-12-d-13.md)). L'Université Paris-Saclay (`UPSACLAY`) est le premier établissement chargé ; ses échelles et nœuds sont décrits ci-dessous. Un même laboratoire peut figurer dans les périmètres de plusieurs établissements (UMR à tutelles multiples) : les chiffres d'un établissement ne mélangent jamais ceux d'un autre. L'interface qui permettra à un autre établissement de charger son référentiel (recherche d'institution ou fichier CSV) relève du jalon M9 de [`todo-list.md`](../todo-list.md).

## Échelles de l'Université Paris-Saclay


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

## Rattachement des participations (M2.6)

Mise en œuvre : [`pipeline/src/rpf/link/participations.py`](../pipeline/src/rpf/link/participations.py), `rpf link`, lancé par l'ingestion après le chargement ; idempotent.

| Cas | Traitement | `resolution_method` |
|---|---|---|
| Identifiant exact d'une organisation du référentiel, lu dans les identifiants publiés par une des sources de la participation, dans l'ordre RNSR > SIREN > PIC > ROR > Paysage | Rattachement (confiance 1) | `rnsr_exact`, `siren_exact`, `pic_exact`, `ror_exact`, `paysage_exact` |
| Organisme national (CNRS, CEA, Inserm, INRAE, Inria, ONERA, IHES) reconnu sans laboratoire (D-21, appliquée à tous les financeurs) | Pas de rattachement ; revue, motif `organisme_national_sans_laboratoire` | |
| Deux organisations différentes au même niveau d'identifiant | Pas de rattachement ; revue, motif `identifiants_contradictoires` | |
| Nom seul, identique une fois normalisé au nom officiel d'une institution du référentiel | Pas de rattachement ; revue, motif `nom_identique_etablissement_du_site` (ou D-21 pour un organisme national) ; un nom partagé (Université Paris-Saclay : EPE et ComUE) donne les deux candidats | |
| Autre nom seul | Rien (hors périmètre, aucune proposition) | |
| Rattachement manuel | Jamais modifié | `manuel` |

Un rattachement automatique qui ne tient plus est retiré ; une proposition ouverte dont la participation est rattachée ou a disparu est close (`resolu`). Une proposition déjà faite, quel que soit son statut, n'est pas refaite.

Mesures sur une copie locale du premier chargement (15/12/2026) : 5 717 participations rattachées (4 512 par RNSR, 124 par SIREN, 1 081 par Paysage), **4 266 projets dans le périmètre** (ANR 3 577, Union européenne 534, DIM Île-de-France 145, INCa 8, ANSES 2) ; en revue : 8 352 participations d'organismes nationaux sans laboratoire, 467 noms identiques à un établissement du site. Questions ouvertes : D-25 (établissements rattachés mais hors périmètre : UVSQ, Université d'Évry, ComUE) et D-26 (noms sans identifiant).

## Identifiants de Paris-Saclay

Voir [`config/identifiants_paris_saclay.yaml`](../config/identifiants_paris_saclay.yaml). Attention : scanR / Paysage connaît deux entités (G2qA7 pour l'établissement actuel, dV766 pour l'ancienne ComUE) ; les deux doivent être interrogées.

## Points d'attention

- Les sommes par nœud **ne sont pas additives** : un projet porté par deux labos de facultés différentes compte dans chacune.
- Les rattachements sont datés (`valid_from`, `valid_to`) : un labo peut changer de faculté ou fusionner.
- Les participants des sources européennes sont des entités juridiques (tutelles : CNRS, CEA, Inserm, université), pas des labos ; le rattachement labo passe par scanR, HAL ou les codes unité.
