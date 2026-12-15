# 0023 · 2026-12-15 · M2.3 connecteurs PCRI et parties Horizon 2020

- **Jalon / tâches** : M2.3 (faite) ; référentiel des dispositifs complété pour Horizon 2020 (annoncé en M1.5 pour M2.3) ; D-21 et D-22 proposées ([`todo-list.md`](../todo-list.md))
- **Commit** : « M2.3 : connecteurs PCRI, parties Horizon 2020, D-21 et D-22 proposées », pied `Journal: 0023`

## Contexte

Le porteur a demandé de poursuivre le jalon en cours en vérifiant le périmètre. Le contrôle :
- jalon actif : M2 ;
- la tâche suivante dans l'ordre de [`handoff.md`](../handoff.md) est M2.3 ;
- les sources S28 à S31 sont au lot 1 ;
- rien n'est pris hors du jalon. Les deux besoins nouveaux, les titres et dates CORDIS et la règle des organismes nationaux, sont proposés en D-21 et D-22, pas réalisés.

## Réalisé

- [`pipeline/src/rpf/connectors/pcri.py`](../pipeline/src/rpf/connectors/pcri.py) : connecteurs S28 (Horizon Europe), S29 (Horizon 2020), S30 (ERC) et S31 (MSCA).
  - `fetch_raw` télécharge l'export parquet et écrit un manifeste.
  - `to_staging` produit un `ProjectRecord` par numéro de projet, avec ses participants, identifiants compris (Paysage, ROR, SIREN, PIC, RNSR).
  - Règles détaillées dans [`docs/modele-donnees.md`](../docs/modele-donnees.md#staging-pcri-m23).
  - `rpf ingest --source S28|S29|S30|S31`, sans écriture en base.
- [`instruments.py`](../pipeline/src/rpf/link/instruments.py) gagne `build_h2020_parts` et `merge_h2020_parts`, appelés par `rpf referentiel dispositifs --pcri-h2020`.
  - 29 parties de programme Horizon 2020 sont ajoutées à [`funding_instruments.csv`](../config/referentiels/funding_instruments.csv), qui passe à 588 dispositifs.
  - Elles sont chargées sur Neon `production` par insertion avec mise à jour en cas de doublon.
  - Empreinte en base et dans le code : `a1a00a7683c1bbae2461d504e245a976`, 588 lignes.
- Tests : [`test_connector_pcri.py`](../pipeline/tests/test_connector_pcri.py) ajoute 4 tests, et `test_seed_structure` est mis à jour. La suite compte 70 tests.
- Mesures sur les exports du 15/12/2026 : [`docs/modele-donnees.md`](../docs/modele-donnees.md#staging-pcri-m23) ; statuts des sources S28 à S31 mis à jour dans le catalogue.

## Décisions

- **D-21 proposée** : les participations des organismes nationaux aux projets européens sans laboratoire identifié.
  - Proposition : aucun rattachement automatique au périmètre. Ces participations vont en `review_queue` avec un motif, et sont comptées à part.
- **D-22 proposée** : le fichier projets de CORDIS (S27) en complément de S29 à S31, pour les titres manquants d'Horizon 2020, les dates de début et de fin et le coût total.
- Aucune autre.

## Sources consultées

- PCRI : https://data.enseignementsup-recherche.gouv.fr/api/explore/v2.1/catalog/datasets/fr-esr-horizon-projects-entities/exports/parquet, et les jeux `fr-esr-h2020-projects-entities`, `fr-esr-erc-projects-entities` et `fr-esr-msca-projects-entities` (S28 à S31, Licence Ouverte)
- CORDIS, cité pour D-22 : S27

## Points ouverts / suite

- D-21 et D-22.
- Dans S29, l'Université Paris-Sud semble publiée sous « Université Paris-Saclay » (86 projets). À contrôler en M2.7.
- Certains participants sont des entreprises individuelles publiées sous le nom de leur exploitant. C'est une donnée publique de la Commission, sous Licence Ouverte dans la PCRI. Elle n'est utile qu'aux projets du périmètre et sera à revoir au chargement (M2.4).
- Prochaine tâche dans l'ordre : M2.1 (scanR), puis M2.4 (chargement en base, avec la migration déjà identifiée).
