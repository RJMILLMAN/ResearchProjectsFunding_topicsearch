# 0018 · 2026-12-14 · M1 clos ; D-05 et D-18 appliquées, codes ANR normalisés

- **Jalon / tâches** : M1 clos, M2 actif ; M1.6 précisée ; M3 (DoD et M3.8) et M5.3 complétées (voir [`../todo-list.md`](../todo-list.md))
- **Commit** : « M1 clos ; D-05 et D-18 appliquées, codes ANR normalisés » (`Journal: 0018`)

## Contexte

Réponses du porteur du 14/12/2026 au [journal 0016](0016_2026-12-14_m1-5-dispositifs-anr-et-horizon-europe-amorces.md) : D-18 validée ; `LabCom` et `LABCOM` désignent le même appel, à normaliser ; M1 terminé ; le référentiel AppliLabo / CRISalid sera transmis dès réception, avec un nouveau run à prévoir ; D-05 validée telle que proposée, avec une réglette et un calendrier (années ou dates de début et de fin) dans l'application, en gardant l'architecture nationale du projet et le cas DGSA « handicap » sur le périmètre iso de l'analyse bibliométrique comme modèle de réponse.

## Réalisé

- **Normalisation des codes ANR** ([`../pipeline/src/rpf/link/instruments.py`](../pipeline/src/rpf/link/instruments.py)) : les codes ANR_01 qui ne diffèrent que par la casse forment un seul dispositif, écrit comme dans le plus grand nombre de projets ; toutes les écritures sont gardées dans la nouvelle colonne `variantes` et reconnues par `resolve_code` (pour l'ingestion M2.2). 11 paires fusionnées : `LabCom` (334 projets, avec `LABCOM`), `Agrobiosphere`, `BiodivERsA`, `CoEN`, `E-Rare`, `ERA-NET SusCrop`, `ERA-Net ARIMNet`, `EuroNanoMed III`, `EuronanoMed II`, `MATETPRO`, `PEA`. Les variantes qui diffèrent par plus que la casse (`E-Rare-2` et `E-RARE 2`, `ERA-NET` et `ERAnet`) ne sont pas fusionnées.
- **Référentiel reconstruit** depuis les mêmes fichiers sources : 559 dispositifs ([`../config/referentiels/funding_instruments.csv`](../config/referentiels/funding_instruments.csv)).
- **Script de chargement** : table temporaire, insertion ou mise à jour, puis retrait des codes ANR absents du référentiel (une clé étrangère bloquerait le retrait d'un dispositif déjà utilisé par un projet). Tests : 60, `ruff` sans remarque.
- **Base Neon `production`** (une transaction) : 11 dispositifs absorbés retirés ; contrôle : 559 lignes, empreinte `9ad91685c85b0b4268c4596860725bc6` identique en base et dans le code.
- **D-18** appliquée au catalogue ([`../config/sources.yaml`](../config/sources.yaml), [`../docs/sources.md`](../docs/sources.md) régénéré, 59 sources) : jeu ADEME « Programmes d'État » ajouté à [S16](../docs/sources.md#s16) ; [S19](../docs/sources.md#s19) passée du hors-périmètre au lot 3, lue par les captures de la Wayback Machine ; nouvelle source [S59](../docs/sources.md#s59) (jeux France 2030 de l'ANR, lot 3) ; recueil des AAP Bpifrance documenté dans [S18](../docs/sources.md#s18) ; démonstrateurs CDC et sites clés en main notés hors périmètre ; M5.3 complétée. [`../CLAUDE.md`](../CLAUDE.md) : la règle réseau mentionne cette exception décidée.
- **D-05** : depuis 2010 pour l'ANR, depuis 2014 pour l'UE. Tâche M3.8 (filtre de période commun aux vues : réglette des années, calendrier des dates, valeurs par défaut par établissement, cas de référence 2022-2026 du recensement « handicap ») et DoD de M3 complétée.
- **M1 clos** (DoD vérifiée au [journal 0016](0016_2026-12-14_m1-5-dispositifs-anr-et-horizon-europe-amorces.md)) ; M2 devient le jalon actif. M1.6 précisée : nouveau run complet des chargements de référentiel à réception du référentiel AppliLabo / CRISalid, empreintes comparées.
- [`../handoff.md`](../handoff.md) réécrit pour M2 (ordre proposé : ANR, puis PCRI ; prérequis : accès en écriture du pipeline à la base, stockage des données brutes, D-03 pour M2.5). [`../docs/modele-donnees.md`](../docs/modele-donnees.md) : section « Dispositifs » mise à jour.

## Décisions

- **Porteur (14/12/2026)** : D-05 et D-18 décidées ; normalisation des variantes de casse des codes ANR ; clôture de M1 ; nouveau run complet de M1.6 à réception du référentiel.

## Sources consultées

- Aucune nouvelle lecture : référentiel reconstruit depuis les fichiers ANR_01, ANR_02 et CORDIS lus au [journal 0016](0016_2026-12-14_m1-5-dispositifs-anr-et-horizon-europe-amorces.md).
- Liste des sources des opérateurs France 2030 transmise par le porteur, issue du projet [hackathon-assemble-nationnal-dataset](https://github.com/waxland/hackathon-assemble-nationnal-dataset/tree/main/scripts).

## Points ouverts / suite

- Accès en écriture du pipeline à la base pour M2 (secret `DATABASE_URL` de l'environnement d'exécution ou secrets GitHub de M4.0).
- Identifiants du stockage objet Neon pour les données brutes (M2.8).
- D-03 avant M2.5 ; D-02 et D-09 avant M3.
