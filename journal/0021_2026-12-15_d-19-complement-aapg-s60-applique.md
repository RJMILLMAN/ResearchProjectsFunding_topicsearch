# 0021 · 2026-12-15 · D-19 complément AAPG S60 appliqué

- **Jalon / tâches** : M2.2 (complément), M2.4 (préparée) ; D-19 décidée, D-20 proposée ([`todo-list.md`](../todo-list.md))
- **Commit** : « D-19 : complément AAPG de data.anr.fr appliqué à ANR_01, D-20 proposée », pied `Journal: 0021`

## Contexte

Le porteur a validé D-19 le 15/12/2026, avec cette consigne : automatiser tout de suite si c'est trivial, sinon plus tard. Il a aussi signalé, pour information, la liste des tutelles AAPG 2014-2024 et le lexique des actions France 2030 de data.anr.fr.

## Réalisé

- [`pipeline/src/rpf/connectors/anr_aapg.py`](../pipeline/src/rpf/connectors/anr_aapg.py) télécharge les exports CSV `aapg-projets` et `tutelles-aapg0`, avec un manifeste. Il les joint ensuite aux enregistrements S09 par code projet et code partenaire.
  - Le module ne remplace jamais une valeur fournie par S09. Un RNSR de S60 ne complète qu'un partenaire qui n'en a pas, et toute divergence est comptée.
  - Le jeu `tutelles-aapg0` a été retenu de préférence à `aapg-partenaires`. Il a les mêmes 38 816 lignes, avec en plus le RNSR et les catégories de tutelle.
- [`models.py`](../pipeline/src/rpf/models.py) reçoit trois nouveaux champs : `instrument_detail` pour le projet, `host_institution` et `managing_institution` pour le partenaire. Le comité va dans `funder_classification`.
- `rpf ingest --source S09` télécharge et applique le complément S60. Deux options : `--complement <dossier>` pour relire un dossier déjà téléchargé, `--sans-complement` pour s'en passer.
- Le test `test_s60_complement_enriches_s09_without_overwriting` porte la suite à 66 tests.
- Mesures sur les exports du 15/12/2026 :
  - instrument fin pour 15 651 projets ANR_01 : 8 356 PRC, 3 971 JCJC, 1 511 PRCE, 1 504 PRCI, 309 PRME ;
  - tutelles pour 38 805 partenaires ;
  - aucun RNSR en plus : identiques sur 32 262 partenaires, divergents sur 3.
  - Les partenaires sans RNSR n'ont pas non plus de nom de laboratoire dans S60. L'apport pour le rattachement se limite donc aux tutelles.
  - L'édition AAPG 2026 est absente de S60.
- Catalogue :
  - [S60](../docs/sources.md#s60) passe au lot 1, avec sa licence relevée ;
  - [S61](../docs/sources.md#s61) est ajoutée, hors périmètre. Elle couvre 158 des 166 codes `ANR:PIA`, soit 2 416 projets sur 2 828.
- Documentation : [`docs/modele-donnees.md`](../docs/modele-donnees.md#staging-anr-m22), [`handoff.md`](../handoff.md).

## Décisions

- **D-19 décidée** par le porteur le 15/12/2026.
- **D-20 proposée** : les jeux de data.anr.fr (S60, S61) sont sous ODbL, qui impose l'attribution et le partage à l'identique des bases dérivées utilisées publiquement. Les autres sources du lot 1 sont sous Licence Ouverte.
  - Proposition : publier les données dérivées sous ODbL, en citant les producteurs. Le code reste sous MIT.
  - Variante : garder les champs issus de data.anr.fr hors des exports publics.
  - D-20 est à trancher avant de charger ces champs en base.
- Proposé au parking lot : les libellés et les types des dispositifs `ANR:PIA` tirés de S61, avant M3.3 et après D-20.

## Sources consultées

- https://data.anr.fr/pages/aapg/ et https://data.anr.fr/explore/assets/tutelles-aapg0/view/ (S60)
- https://data.anr.fr/pages/fr-30-liste-actions/ (S61, jeu `ods_france2030-actions`)
- Licence ODbL : relevée dans les métadonnées des jeux, champ `license`, avec le lien https://www.opendatacommons.org/licenses/odbl/1.0/

## Points ouverts / suite

- D-20.
- L'accès à data.anr.fr coupe par intermittence à travers le proxy de la session. `fetch_raw` réessaie trois fois.
- Le téléchargement réel reste à valider par l'action `ingestion` sur S09. Il récupère désormais aussi S60.
- Prochaine tâche proposée : M2.3 (PCRI).
