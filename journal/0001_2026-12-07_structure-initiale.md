# 0001 · 2026-12-07 · Structure initiale

- **Jalon / tâches** : M0.1 à M0.6 (voir [`../todo-list.md`](../todo-list.md))
- **Commit** : « Structure initiale du dépôt : pilotage, catalogue des sources, périmètres, squelette pipeline » (`Journal: 0001`)

## Contexte

Demande du porteur : structurer le dépôt à partir de l'inventaire des sources de données sur les projets financés ([`../docs/inventaire/Sources_projets_finances_Paris-Saclay.xlsx`](../docs/inventaire/Sources_projets_finances_Paris-Saclay.xlsx), produit le même jour). Objectif : une base mise à jour régulièrement, qui collecte et dédoublonne les projets, les rattache aux structures et institutions, et alimente un tableau de bord Vercel (périmètres, thématiques, topics, contrats par financeur, dispositifs ; export PNG, export PPT sur modèle institutionnel, interface conversationnelle).

## Réalisé

- Fichiers de pilotage : [`../README.md`](../README.md), [`../CLAUDE.md`](../CLAUDE.md), [`../todo-list.md`](../todo-list.md) (règles anti-dérive, 11 décisions ouvertes, jalons M0 à M8, parking lot), [`../journal.md`](../journal.md), gabarit [`_TEMPLATE.md`](_TEMPLATE.md), script [`../scripts/new_journal_entry.py`](../scripts/new_journal_entry.py).
- Catalogue machine-lisible [`../config/sources.yaml`](../config/sources.yaml) (55 sources : 10 en lot 1, 7 en lot 2, 10 en lot 3, 28 hors périmètre) et rendu [`../docs/sources.md`](../docs/sources.md) avec liens, via [`../scripts/render_sources_doc.py`](../scripts/render_sources_doc.py).
- Référentiels : [`../config/perimetres.yaml`](../config/perimetres.yaml) (échelles GE, PE, ETAB, LABO), [`../config/financeurs.yaml`](../config/financeurs.yaml) (33 financeurs, identifiants OpenAlex / Crossref / ROR / OpenAIRE), [`../config/identifiants_paris_saclay.yaml`](../config/identifiants_paris_saclay.yaml).
- Documentation : [`../docs/architecture.md`](../docs/architecture.md), [`../docs/modele-donnees.md`](../docs/modele-donnees.md), [`../docs/dedoublonnage.md`](../docs/dedoublonnage.md), [`../docs/perimetres.md`](../docs/perimetres.md).
- Schéma PostgreSQL proposé : [`../db/schema.sql`](../db/schema.sql).
- Pipeline Python `rpf` : configuration, schéma de staging, interface des connecteurs, stubs scanR / ANR / PCRI, normalisation des identifiants de financement (codes ANR, conventions UE, DOI de projets) avec 20 tests qui passent ([`../pipeline/tests/`](../pipeline/tests/)).
- CI ([`../.github/workflows/ci.yml`](../.github/workflows/ci.yml) : lint, tests, catalogue à jour) et ingestion manuelle ([`../.github/workflows/ingest.yml`](../.github/workflows/ingest.yml), planification commentée jusqu'à M4).

## Vérifications faites

- Tous les identifiants data.gouv.fr cités dans le catalogue ont été résolus (API data.gouv et MCP data.gouv).
- ROR des établissements-composantes et des universités membres associées vérifiés par l'API ROR : AgroParisTech `02kbmgc12`, CentraleSupélec `019tcpt25`, ENS Paris-Saclay `00hx6zz33`, IOGS `00d0rke27`, UVSQ `03mkjjy25`, UEVE `00e96v939`.
- Licences corrigées dans le catalogue : INCa (S14) en Licence Ouverte v2.0 ; ANRS MIE (S15) non spécifiée sur data.gouv.
- Le fichier xlsx d'inventaire est figé au 07/12/2026 ; la référence vivante est désormais `config/sources.yaml`.

## Décisions

Aucune décision tranchée. Décisions demandées au porteur : D-01 à D-11 (voir la section 2 de [`../todo-list.md`](../todo-list.md)), en priorité D-01 (base), D-03 (unité de compte « contrat ») et D-06 (référentiel des labos et rattachement aux facultés).

## Sources consultées

- API data.gouv.fr : <https://www.data.gouv.fr/api/1/>
- API ROR : <https://api.ror.org/v2/organizations>
- Sources décrites dans [`../docs/sources.md`](../docs/sources.md) (inventaire du 07/12/2026).

## Points ouverts / suite

- Démarrer M1 dès que D-01 et D-06 sont levées.
- Fournir la liste des 3 à 5 laboratoires pilotes pour M2.7.
- Sens exact de « OpenUI » à préciser (D-07) ; aucune dépendance LLM avant M8.
