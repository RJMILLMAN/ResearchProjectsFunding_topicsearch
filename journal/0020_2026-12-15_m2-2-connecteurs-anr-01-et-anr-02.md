# 0020 · 2026-12-15 · M2.2 connecteurs ANR_01 et ANR_02

- **Jalon / tâches** : M2.2 (faite), M2.4 (préparée), maintenance de la CI ([`todo-list.md`](../todo-list.md))
- **Commit** : « M2.2 : connecteurs ANR_01 et ANR_02, rpf ingest, D-19 proposée », pied `Journal: 0020`

## Contexte

Le porteur a lancé l'action `controle-connexion` du workflow d'ingestion le 15/12/2026 : connexions directe et mutualisée réussies, sans chaîne affichée, avec un avertissement sur Node.js 20 (actions `checkout@v4` et `setup-python@v5`). Il a signalé les jeux AAPG de data.anr.fr. Tâche de la session : M2.2, sans écriture en base.

## Réalisé

- [`pipeline/src/rpf/connectors/anr.py`](../pipeline/src/rpf/connectors/anr.py) : connecteur commun à ANR_01 ([S09](../docs/sources.md#s09)) et ANR_02 ([S10](../docs/sources.md#s10)).
  - `fetch_raw` résout les ressources « depuis 2010 » par l'API data.gouv (CSV de préférence), les télécharge dans `data/raw/<source>/<date>/` et écrit un manifeste (URL, octets, SHA-256).
  - `to_staging` lit le CSV ou le classeur Excel par nom de colonne. Les colonnes du responsable scientifique (nom, prénom, ORCID) ne sont jamais lues.
  - Un `ProjectRecord` par code de décision, avec titre et résumé français et anglais, dispositif rapproché du référentiel (variantes de casse comprises), DOI gardé seulement s'il est actif, et partenaires (rôle, montant, RNSR validé, code partenaire, catégorie, ville, pays).
  - Les éditions antérieures à 2010 sont écartées (D-05) et comptées. Un code de dispositif inconnu est gardé brut et compté, jamais deviné.
- [`pipeline/src/rpf/models.py`](../pipeline/src/rpf/models.py) : champs `title_en`, `abstract_en`, `language`, `instrument_raw`, et pour les partenaires `source_participant_id`, `category`, `city`, `country`.
- [`pipeline/src/rpf/cli.py`](../pipeline/src/rpf/cli.py) : `rpf ingest --source S09|S10` (téléchargement, ou `--depuis` un dossier brut) écrit le staging et un rapport, sans écrire en base. L'action `ingestion` du workflow l'appelle déjà.
- [`pipeline/tests/test_connector_anr.py`](../pipeline/tests/test_connector_anr.py) : 5 tests (colonnes nominatives écartées, CSV et Excel, D-05, doublons, dispositifs, choix des ressources, manifeste). 65 tests au total.
- Mesures sur les fichiers réels : [`docs/modele-donnees.md`](../docs/modele-donnees.md#staging-anr-m22).
  - ANR_01 : 27 374 projets ; 47 210 lignes de partenaires sur 85 993 portent un RNSR valide ; tous les codes de dispositif reconnus.
  - ANR_02 : 2 795 projets après exclusion de 33 éditions 2006-2007 ; ni RNSR ni montant par partenaire.
  - 3 197 projets ANR_01 comptent au moins un laboratoire UPSACLAY par le seul RNSR (1 452 sur 2022-2026).
- CI : `actions/checkout@v6` et `actions/setup-python@v6` dans [`ci.yml`](../.github/workflows/ci.yml) et [`ingest.yml`](../.github/workflows/ingest.yml). Les deux versions tournent sous Node.js 24 (notes de version des dépôts `actions/checkout` et `actions/setup-python`).
- Catalogue : [S60](../docs/sources.md#s60) ajoutée hors périmètre en attente de D-19 ; clé de rattachement de S09 corrigée (RNSR, pas de SIRET).

## Décisions

- **D-19 proposée** : intégrer les jeux AAPG de data.anr.fr au lot 1 comme complément de S09.
  - Apport : l'instrument fin (PRC, PRCE, JCJC, PRME), absent de S09, et le laboratoire et les tutelles des partenaires, pour rattacher en M2.6 les partenaires sans RNSR.
  - Aucune tâche nouvelle.
  - En attente du porteur.
- Aucune autre.

## Sources consultées

- ANR_01 : https://www.data.gouv.fr/datasets/anr-01-projets-anr-dos-et-dgds-detail-des-projets-et-des-partenaires (S09)
- ANR_02 : https://www.data.gouv.fr/datasets/60ca244980d5c4f0aecd07d1/ (S10)
- data.anr.fr, AAPG : https://data.anr.fr/pages/aapg/ (S60)
- Notes de version : https://github.com/actions/checkout/releases et https://github.com/actions/setup-python/releases (outillage de CI, pas des sources de données)

## Points ouverts / suite

- Le téléchargement depuis static.data.gouv.fr coupe à travers le proxy de la session (pertes de tunnel, pas un refus). Les tests portent donc sur les fichiers du 02/12 et du 10/12/2026 déjà téléchargés. Le porteur peut valider le téléchargement réel en lançant l'action `ingestion` avec `S09`, puis `S10`.
- Chargement en base (M2.4) : une migration préalable est nécessaire.
  - Ajouter deux colonnes à `project` pour le titre et le résumé anglais.
  - Ajouter le code partenaire de la source à la clé d'unicité de `participation`. Sans lui, on mesure 1 181 doublons « projet, nom, rôle » dans ANR_01 et 159 dans ANR_02.
- D-19 en attente.
- Prochaine tâche proposée : M2.3 (PCRI).
