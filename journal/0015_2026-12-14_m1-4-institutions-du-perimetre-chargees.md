# 0015 · 2026-12-14 · M1.4 : institutions du périmètre chargées

- **Jalon / tâches** : M1.4 cochée (voir [`../todo-list.md`](../todo-list.md)) ; prochaine tâche M1.5
- **Commit** : « M1.4 : institutions du périmètre chargées » (`Journal: 0015`)

## Contexte

Tâche M1.4 du jalon actif : charger les institutions du périmètre (tutelles, établissements-composantes, UVSQ, UEVE) avec leurs identifiants SIREN, ROR, PIC et Paysage, pour que le rattachement des participations sans laboratoire (règle 2 de [`../config/perimetres.yaml`](../config/perimetres.yaml)) repose sur des données en base.

## Réalisé

- **Périmètre** : 16 institutions. Aux 14 attendues (EPE, UVSQ, UEVE, AgroParisTech, CentraleSupélec, ENS Paris-Saclay, IOGS, CEA, CNRS, IHES, INRAE, Inria, Inserm, ONERA) s'ajoutent les deux prédécesseurs de l'EPE, la ComUE Paris-Saclay et l'Université Paris-Sud : sans eux, les participations signées avant 2020 ne se résolvent pas, et le nœud `PE-SIGNATURE-PARIS-SUD` existe déjà.
- **Collecte** (réponses brutes conservées hors dépôt) :
  - Paysage via l'API scanR des organisations ([S49](../docs/sources.md#s49)) : identifiant Paysage, SIREN, ROR, UAI, statut, nature juridique ;
  - registre ROR ([S50](../docs/sources.md#s50)) : contrôle du nom et du statut de chaque ROR (Paris-Sud inactif, successeur `03xjwb503`) ;
  - PIC : fiches OpenAIRE liées au ROR ([S03](../docs/sources.md#s03), point d'accès des organisations) et participants CORDIS Horizon Europe et H2020 ([S27](../docs/sources.md#s27), fichiers `organization.csv` du 27/11/2026), rapprochés par la TVA française, qui contient le SIREN.
- **Règles et résultats** :
  - SIREN et Paysage : 16 sur 16, clé de Luhn vérifiée ;
  - ROR : 15 sur 16, la ComUE ne porte pas le ROR qu'elle partage avec l'EPE (sinon une résolution par ROR serait ambiguë ; la validation refuse tout identifiant porté par deux institutions) ;
  - PIC : 14 sur 16. Dix par deux lectures concordantes (dont INRAE, où CORDIS tranche entre deux PIC OpenAIRE, et l'IHES, confirmé dans CORDIS par le nom et la ville faute de TVA). Quatre par la seule lecture CORDIS (PIC enregistré sous la TVA de l'institution, avec des centaines à des milliers de participations) : AgroParisTech, CEA, CNRS, Inserm. Aucun pour la ComUE et Paris-Sud ;
  - SIRET : non retenu, Paysage en donne plusieurs par institution sans désigner le siège ;
  - nature : `institution_publique`, sauf l'IHES (fondation) et l'IOGS (association reconnue d'utilité publique), `association_fondation`.
- **Référentiel versionné** : [`../config/referentiels/upsaclay_institutions.yaml`](../config/referentiels/upsaclay_institutions.yaml), avec la provenance et le niveau de confiance de chaque identifiant.
- **Code** : [`../pipeline/src/rpf/link/institutions.py`](../pipeline/src/rpf/link/institutions.py) (validation, organisations, relations, rattachements, empreinte), commande `rpf referentiel institutions`, [`../pipeline/tests/test_institutions.py`](../pipeline/tests/test_institutions.py) (6 tests, dont la cohérence des ROR avec `perimetres.yaml` et `financeurs.yaml`). 55 tests au total, `ruff` sans remarque.
- **Base Neon `production`** (une transaction, script exécuté deux fois) : 16 organisations, 8 relations (2 `predecesseur`, 2 `membre`, 4 `composante`), 12 rattachements institutionnels (`assigned_by = 'S49:2026-12-14'`), établissement `UPSACLAY` relié à `siren:130026024`. Empreinte `41a08d4d7b01dcc4b4a979319398d3c7` identique en base et dans le code. État : 274 organisations, 624 rattachements.
- **Definition of Done de M1** : la requête des laboratoires par nœud répond (ex. `GE-COMPOSANTES-PE` 132, `GE-UMR-UVSQ-UEVE` 35) ; les nœuds facultés restent vides (M1.6).
- Documentation : [`../docs/perimetres.md`](../docs/perimetres.md) (section « Institutions du périmètre »), catalogue des sources (points d'accès utilisés ajoutés à S03 et S27, [`../docs/sources.md`](../docs/sources.md) régénéré), [`../handoff.md`](../handoff.md), [`../CLAUDE.md`](../CLAUDE.md), [`../todo-list.md`](../todo-list.md).

## Décisions

- Aucune décision D-xx nouvelle. Choix de mise en œuvre consignés ci-dessus (prédécesseurs inclus, identifiant partagé non porté, PIC à une lecture signalé, SIRET non retenu).

## Sources consultées

- S49 : <https://scanr.enseignementsup-recherche.gouv.fr/api/scanr-organizations/_search>
- S50 : <https://api.ror.org/v2/organizations/>
- S03 : <https://api.openaire.eu/graph/v3/organizations?pid=>
- S27 : <https://cordis.europa.eu/data/cordis-HORIZONprojects-csv.zip> (SHA-256 `8dce863d…f63d`), <https://cordis.europa.eu/data/cordis-h2020projects-csv.zip> (SHA-256 `1c9938b6…ea1b`)
- Le portail `data.enseignementsup-recherche.gouv.fr` a de nouveau coupé les connexions (deux essais) ; il n'a pas été nécessaire.

## Points ouverts / suite

- PIC à une seule lecture (AgroParisTech, CEA, CNRS, Inserm) : à confirmer lors de l'ingestion PCRI (M2.3), où ces PIC devront ressortir avec ces institutions.
- Le CNRS a sept autres PIC déclarés sous sa TVA (laboratoires) et INRAE un ancien PIC (999479271, vraisemblablement l'INRA) : non retenus pour l'institution, à traiter au rattachement des participations (M2.6).
- M1.5 : amorcer les dispositifs pour l'ANR et Horizon Europe.
