# Périmètres institutionnels et rattachement

Configuration : [`config/perimetres.yaml`](../config/perimetres.yaml). Tables : `establishment`, `perimeter_scale`, `perimeter_node`, `org_perimeter` dans [`db/schema.sql`](../db/schema.sql).

## Plusieurs établissements (D-12)

Chaque établissement définit ses propres échelles et nœuds ; toutes les clés de périmètre incluent le code d'établissement ([journal 0003](../journal/0003_2026-12-08_m1-1-schema-valide-et-cree-sur-neon-d-12-d-13.md)). L'Université Paris-Saclay (`UPSACLAY`) est le premier établissement chargé ; ses échelles et nœuds sont décrits ci-dessous. Un même laboratoire peut figurer dans les périmètres de plusieurs établissements (UMR à tutelles multiples) : les chiffres d'un établissement ne mélangent jamais ceux d'un autre. L'interface qui permettra à un autre établissement de charger son référentiel (recherche d'institution ou fichier CSV) relève du jalon M9 de [`todo-list.md`](../todo-list.md).

## Échelles de l'Université Paris-Saclay


| Échelle | Nœuds |
|---|---|
| **GE** : grand établissement | Composantes du PE ; UMR organismes × UVSQ / UEVE ; Unités propres des organismes ; Établissements-composantes |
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

Ce dépôt étant public et la source privée, la table **n'est pas recopiée ici** : elle est lue depuis un clone local du dépôt source. Commande ([`pipeline/src/rpf/link/referentiel.py`](../pipeline/src/rpf/link/referentiel.py)) :

```bash
rpf referentiel perimetre --source <clone>/data/export/cdp/laboratoires.csv --sortie data/staging/perimetre_UPSACLAY.sql
```

Le script SQL produit (non versionné, `data/staging/`) est appliqué en une transaction ; le chargement du 08/12/2026 a été contrôlé par une empreinte MD5 calculée en base et localement ([journal 0009](../journal/0009_2026-12-08_m1-2-perimetre-upsaclay-charge-depuis-s56-d-06.md)).

### Règles d'affectation appliquées

| Nœud | Règle (d'après [`config/perimetres.yaml`](../config/perimetres.yaml)) | Structures |
|---|---|---|
| `LABO-<rnsr>` | Toute structure dont le RNSR est valide | 258 |
| `GE-COMPOSANTES-PE` | Tutelle Université Paris-Saclay (EPE), quel que soit son rôle | 110 |
| `GE-UMR-UVSQ-UEVE` | Tutelle UVSQ ou Université d'Évry **et** au moins une tutelle organisme (31) ; s'y ajoutent, conservées à vérifier, les unités mixtes UVSQ / Évry dont le partenaire n'est pas un organisme du périmètre (4, décision du 08/12/2026) | 35 |
| `GE-UNITES-PROPRES-ORGANISMES` | Type RNSR « Unité propre » et tutelles du périmètre toutes de nature organisme | 56 |
| `GE-UMR-ORGANISMES` | Unité mixte dont les tutelles du périmètre sont toutes des organismes, sans université (nœud ajouté le 08/12/2026 : une unité partagée entre institutions du GE fait partie du GE) | 11 |
| `GE-ETAB-COMPOSANTES` et `ETAB-*` | Tutelle AgroParisTech (16), CentraleSupélec (14), ENS Paris-Saclay (17) ou Institut d'Optique (1) | 45 |
| `PE-FAC-*` | **Aucune** : ni la table S56 ni le référentiel CRISalid ([S57](sources.md#s57) : 18 graduate schools, 7 fédérations, aucune faculté) ne donnent la faculté de rattachement | 0 |
| `PE-SIGNATURE-*` | Sans objet pour une structure : nœuds réservés aux participations signées sans laboratoire | 0 |

Une structure peut relever de plusieurs nœuds. Aucune affectation n'est faite sans règle : les cas restants vont en file de revue (`review_queue`, type `perimetre_ambigu`). Après les décisions du 08/12/2026 (D-14, [journal 0010](../journal/0010_2026-12-08_d-14-premieres-decisions-du-porteur-appliquees.md)) : 56 entrées ouvertes, 15 résolues.

| Cas | Nombre | Exemples | État au 08/12/2026 |
|---|---|---|---|
| Unité mixte entre organismes, sans université | 11 | IPhT, LLB, NIMBE, LIDYL | **Résolu** : nœud `GE-UMR-ORGANISMES` |
| Validation DiReV du 19/11/2026 non close | 4 | détail interne | **Résolu** : la dernière validation DiReV fait foi (décision du 25/11/2026) ; « en attente » ne porte que sur le sigle au RNSR, « suppression validée » rend la structure inactive (`is_active = false`), rattachements conservés pour l'historique |
| Unité mixte (ou internationale) avec UVSQ ou Évry, partenaire hors organismes du périmètre | 4 | IMPROVE, LBEPS, LITEM, SOURCE | Ouvert : conservées dans `GE-UMR-UVSQ-UEVE`, à vérifier (élimination éventuelle dans un second temps) |
| Unité propre de l'UVSQ ou d'Évry, sans organisme | 23 | CEARC, CHCSC, DANTE, IBISC | Ouvert : tutelle unique UVSQ ou Évry confirmée par CRISalid ; affectation GE à confirmer |
| Aucune tutelle du périmètre dans la table | 28 | AVIZ, DATASHAPE, TAU, IHU SEPSIS | Ouvert : absentes de CRISalid ou sans tutelle ; le RNSR ([S48](sources.md#s48)) les donne (ex. AVIZ : Inria et Université Paris-Saclay), contrôle à reprendre (accès réseau instable le 08/12/2026) |
| RNSR absent (« A créer par le CEA ») : structure non chargée | 1 | TREATMIND | Ouvert : en attente de la création du RNSR |

Les dates de début des tutelles ne sont pas reportées sur les rattachements (`valid_from` vide) : elles concernent la tutelle, pas l'appartenance au périmètre.

## Identifiants de Paris-Saclay

Voir [`config/identifiants_paris_saclay.yaml`](../config/identifiants_paris_saclay.yaml). Attention : scanR / Paysage connaît deux entités (G2qA7 pour l'établissement actuel, dV766 pour l'ancienne ComUE) ; les deux doivent être interrogées.

## Points d'attention

- Les sommes par nœud **ne sont pas additives** : un projet porté par deux labos de facultés différentes compte dans chacune.
- Les rattachements sont datés (`valid_from`, `valid_to`) : un labo peut changer de faculté ou fusionner.
- Les participants des sources européennes sont des entités juridiques (tutelles : CNRS, CEA, Inserm, université), pas des labos ; le rattachement labo passe par scanR, HAL ou les codes unité.
