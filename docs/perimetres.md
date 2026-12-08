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

## Référentiel des laboratoires

La liste des laboratoires et leur affectation aux facultés et établissements-composantes ne sont pas saisies dans ce dépôt : elles sont importées (tâche M1.2, décision D-06 dans [`todo-list.md`](../todo-list.md)) depuis :

- la base CRAFT : <https://github.com/RJMILLMAN/CRAFT> ;
- le RNSR : <https://data.enseignementsup-recherche.gouv.fr/explore/dataset/fr-esr-repertoire-national-structures-recherche/> ([S48](sources.md#s48)).

## Identifiants de Paris-Saclay

Voir [`config/identifiants_paris_saclay.yaml`](../config/identifiants_paris_saclay.yaml). Attention : scanR / Paysage connaît deux entités (G2qA7 pour l'établissement actuel, dV766 pour l'ancienne ComUE) ; les deux doivent être interrogées.

## Points d'attention

- Les sommes par nœud **ne sont pas additives** : un projet porté par deux labos de facultés différentes compte dans chacune.
- Les rattachements sont datés (`valid_from`, `valid_to`) : un labo peut changer de faculté ou fusionner.
- Les participants des sources européennes sont des entités juridiques (tutelles : CNRS, CEA, Inserm, université), pas des labos ; le rattachement labo passe par scanR, HAL ou les codes unité.
