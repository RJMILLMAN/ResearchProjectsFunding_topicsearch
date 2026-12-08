# Règles de dédoublonnage

Un même projet apparaît dans plusieurs sources : un projet ANR est dans [ANR_01 (S09)](sources.md#s09), [scanR (S01)](sources.md#s01), [OpenAIRE (S03)](sources.md#s03), [HAL (S06)](sources.md#s06) et [OpenAlex (S04)](sources.md#s04) ; un projet ERC est dans [CORDIS (S27)](sources.md#s27), les [jeux PCRI du MESRE (S28-S31)](sources.md#s28), scanR et OpenAIRE. Le dédoublonnage produit **un enregistrement `project` par financement**, en gardant chaque enregistrement source dans `source_record` (provenance).

Implémentation : [`pipeline/src/rpf/dedup/keys.py`](../pipeline/src/rpf/dedup/keys.py), testée dans [`pipeline/tests/test_keys.py`](../pipeline/tests/test_keys.py).

## 1. Clé de projet

`project_id = <funder_id>:<grant_id_norm>`

| Financeur | Identifiant natif | Normalisation | Exemples d'entrée acceptés |
|---|---|---|---|
| ANR (dont PIA / France 2030 opérés) | Code ANR | `ANR-AA-XXXX-NNNN` en majuscules | `ANR-21-CE30-0035`, `anr-21-ce30-0035`, `ANR21CE300035`, DOI `10.67599/anr-21-ce30-0035` |
| Commission européenne (FP, H2020, Horizon Europe, ERC, MSCA) | Numéro de convention | Chiffres sans zéros superflus | `101004319`, `690968`, DOI `10.3030/101004319` |
| INCa, DGOS (PHRC), ANRS, ADEME, Région | Identifiant de la source | Défini par connecteur (M2 / M5), documenté ici | à compléter |

Le DOI de projet (préfixe [10.67599 pour l'ANR](https://api.crossref.org/prefixes/10.67599), 10.3030 pour CORDIS) est une clé équivalente au code natif.

## 2. Ordre de résolution

1. **Clé native exacte** (tableau ci-dessus) : fusion automatique.
2. **Correspondance d'identifiants croisés déclarés par la source** : par exemple l'identifiant scanR d'un projet ANR contient le code ANR ; l'enregistrement OpenAIRE `anr_________::<hash>` porte le code dans son champ `code`. Fusion automatique.
3. **Correspondance floue** (même financeur, acronyme identique, titre très proche, même année) : **jamais fusionnée automatiquement**. Une ligne `doublon_probable` est créée dans `review_queue`.

## 3. Priorité des valeurs en cas de conflit

Pour chaque champ, la valeur retenue vient de la source la plus proche du financeur :

1. source primaire du financeur (ANR_01 / ANR_02, CORDIS, INCa, PHRC...) ;
2. jeu retraité par le MESRE (PCRI, scanR) ;
3. agrégateurs (OpenAIRE, OpenAlex, HAL).

Les valeurs écartées restent consultables dans le fichier brut désigné par `source_record.payload_uri` (stockage objet S3 ou archive versée, décision D-13).

## 4. Participations

Une participation est dédoublonnée sur `(project_id, organisation résolue, rôle)`. Si l'organisation n'est pas résolue, sur `(project_id, nom brut normalisé, rôle)`. Le rattachement aux organisations suit [`perimetres.md`](perimetres.md).
