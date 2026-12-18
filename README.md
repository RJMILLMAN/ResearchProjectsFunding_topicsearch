# ResearchProjectsFunding_topicsearch

Base de données des **projets de recherche financés**, à vocation nationale (chaque établissement définit son périmètre ; l'Université Paris-Saclay est le premier établissement chargé), construite à partir de sources ouvertes (ANR, Commission européenne, scanR, INCa, ministère de la Santé, Région Île-de-France...), dédoublonnée, rattachée aux structures de recherche et aux institutions, et mise à jour régulièrement. Restitution prévue dans un tableau de bord déployé sur Vercel.

> **Statut au 18/12/2026** : M0 à M2 clos ; M4 (mise à jour régulière) actif, M3 (tableau de bord) en parallèle. Base Neon en production (44 648 projets, lot 1) ; tableau de bord public : <https://projets-recherche-finances.vercel.app>. État détaillé : [`handoff.md`](handoff.md) et [`todo-list.md`](todo-list.md).

## Ce que le projet doit produire

1. Une base PostgreSQL (Neon) de projets dédoublonnés, avec la provenance de chaque enregistrement et de chaque participation ([`db/schema.sql`](db/schema.sql)) ; les données brutes restent hors base, sur un stockage objet S3.
2. Un rattachement de chaque participation à un laboratoire (RNSR) ou une institution, et aux périmètres de chaque établissement. Pour l'Université Paris-Saclay, depuis le 17/12/2026, les périmètres sont définis par les **tutelles** des laboratoires ([`config/perimetres_tutelles.yaml`](config/perimetres_tutelles.yaml), [`docs/perimetres.md`](docs/perimetres.md)) ; chaque laboratoire entre dans un seul périmètre :
   - **Périmètre composantes** : l'Université est tutelle (détail par faculté) ;
   - **Établissements composantes** : sinon, AgroParisTech, CentraleSupélec, ENS Paris-Saclay ou l'Institut d'Optique est tutelle ;
   - **Organismes de recherche partenaires** : sinon, CEA, CNRS, IHES, INRAE, Inria, ONERA ou Inserm est tutelle ;
   - ces trois périmètres forment le **grand établissement** ; les **universités associées** (UVSQ, Université d'Évry) s'y ajoutent dans la vue « grand établissement et universités partenaires ».
3. Un tableau de bord : périmètres, thématiques, topic analysis, contrats par financeur, dispositifs ; export PNG des graphiques, export PPT sur modèle institutionnel, puis interface conversationnelle (conditionnelle).

## Par où commencer

| Fichier | Pour quoi |
|---|---|
| [`todo-list.md`](todo-list.md) | Jalons, décisions ouvertes, règles anti-dérive, parking lot |
| [`CLAUDE.md`](CLAUDE.md) | Règles de travail (agents et humains) |
| [`journal.md`](journal.md) | Index du journal, une entrée par commit dans [`journal/`](journal/) |
| [`docs/sources.md`](docs/sources.md) | Catalogue des 68 sources avec liens, lots et statut de vérification |
| [`docs/architecture.md`](docs/architecture.md) | Chaîne de traitement et choix techniques |
| [`docs/modele-donnees.md`](docs/modele-donnees.md) | Entités et définitions (projet, participation, contrat, dispositif) |
| [`docs/dedoublonnage.md`](docs/dedoublonnage.md) | Clés et règles de dédoublonnage |
| [`docs/perimetres.md`](docs/perimetres.md) | Périmètres institutionnels et règles de rattachement |
| [`docs/tableau-de-bord.md`](docs/tableau-de-bord.md) | Tableau de bord : filtres, recherche avancée, graphiques, exports |
| [`handoff.md`](handoff.md) | État du projet et point d'entrée d'une nouvelle session |
| [`docs/inventaire/`](docs/inventaire/Sources_projets_finances_Paris-Saclay.xlsx) | Inventaire initial des sources (xlsx, 07/12/2026) |

## Arborescence

```
.
├── CLAUDE.md, README.md, todo-list.md, journal.md
├── journal/                 entrées de journal (NNNN_AAAA-MM-JJ_slug.md) + gabarit
├── config/                  sources.yaml, perimetres_tutelles.yaml, perimetres.yaml, financeurs.yaml, requetes/, referentiels/
├── docs/                    documentation + catalogue rendu + inventaire xlsx
├── db/                      schema.sql, migrations/ (0001 à 0010), droits.sql
├── pipeline/                package Python « rpf » (connecteurs, dédoublonnage, rattachement)
├── app/                     application Next.js 16 et Mantine (Vercel) : tableau de bord, exports, assistant
├── data/                    données locales (raw/ et staging/ ignorés par git ; archives/ : repli D-13)
├── scripts/                 render_sources_doc.py, new_journal_entry.py, build_app_data.py
└── .github/workflows/       ci.yml, ingest.yml (exécution hebdomadaire le lundi, D-37)
```

## Démarrage rapide

```bash
pip install -e "pipeline[dev]"
pytest pipeline/tests
rpf sources --lot lot-1
python scripts/render_sources_doc.py
cd app && npm install && npm test && npx next build
```

## Sources du lot 1 (MVP)

| ID | Source | Lien |
|---|---|---|
| S01 | scanR, index des financements | <https://scanr.enseignementsup-recherche.gouv.fr> |
| S09 | ANR_01 : projets ANR DOS et DGDS | <https://www.data.gouv.fr/datasets/anr-01-projets-anr-dos-et-dgds-detail-des-projets-et-des-partenaires> |
| S10 | ANR_02 : projets ANR DGPIE (PIA / France 2030) | <https://www.data.gouv.fr/datasets/anr-02-projets-anr-dgpie-detail-des-projets-et-des-partenaires> |
| S28 | PCRI Horizon Europe | <https://www.data.gouv.fr/datasets/horizon-europe-projets-laureats-et-participations> |
| S29 | PCRI Horizon 2020 | <https://www.data.gouv.fr/datasets/horizon-2020-projets-laureats-et-participations> |
| S30 | PCRI ERC | <https://www.data.gouv.fr/datasets/pcri-erc-participations-et-projets-laureats> |
| S31 | PCRI Marie Skłodowska-Curie | <https://www.data.gouv.fr/datasets/pcri-actions-marie-curie-participations-et-projets-laureats> |
| S48 | RNSR | <https://data.enseignementsup-recherche.gouv.fr/explore/dataset/fr-esr-repertoire-national-structures-recherche/> |
| S49 | scanR / Paysage, organisations | <https://scanr.enseignementsup-recherche.gouv.fr> |
| S50 | ROR | <https://ror.readme.io> |

Catalogue complet : [`docs/sources.md`](docs/sources.md).

## Licence

Code : à définir (décision D-10 de [`todo-list.md`](todo-list.md)) ; données dérivées sous ODbL (D-20). Les données dérivées restent soumises aux licences de leurs sources (indiquées dans le catalogue).
