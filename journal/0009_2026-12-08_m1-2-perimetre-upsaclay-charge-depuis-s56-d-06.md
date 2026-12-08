# 0009 · 2026-12-08 · M1.2 : périmètre UPSACLAY chargé depuis S56 (D-06)

- **Jalon / tâches** : M1.2 (avancée, non close) ; décision D-06 tranchée, D-14 ouverte (voir [`../todo-list.md`](../todo-list.md))
- **Commit** : « M1.2 : périmètre UPSACLAY chargé depuis S56 (D-06) » (`Journal: 0009`)

## Contexte

Demande du porteur : charger l'établissement Université Paris-Saclay à partir de la version consolidée à date des rattachements établissements ↔ laboratoires du projet OpenAlex-PartenairePrive, en précisant dans la documentation la table CSV utilisée.

## Réalisé

- **Choix de la table** : dans le dépôt privé `RJMILLMAN/OpenAlex-PartenairePrive` (commit `2d56681` du 04/12/2026), la version consolidée la plus récente est [`data/export/cdp/laboratoires.csv`](https://github.com/RJMILLMAN/OpenAlex-PartenairePrive/blob/main/data/export/cdp/laboratoires.csv) : export du 25/11/2026, 259 laboratoires de la liste corrigée, tutelles du périmètre (nature, rôle, année de début), validation DiReV du 19/11/2026 ; 75 594 octets, SHA-256 `94d1a7b8195bdc9bd3a3c3a415b51f7d2b38d7b3d4bf5a57376d59c447373578` (identique à celui consigné dans `Data-Sources.md` du projet source). Les autres candidates ont été écartées : `data/referentiel/laboratoires_perimetre_corrige.csv` (liste sans tutelles), `structures_crisalidin.csv` (référentiel brut figé), `validation_direv_2026-11-19.csv` (8 lignes, déjà reportées dans l'export).
- **Confidentialité** : ce dépôt est public, la source est privée ; la table n'est pas recopiée. Elle est lue depuis un clone local et contrôlée par son empreinte. Le dépôt source n'a pas été modifié.
- [`../config/sources.yaml`](../config/sources.yaml) : nouvelle source **S56** (lot 1) ; [`../docs/sources.md`](../docs/sources.md) régénéré ; remarque de S48 mise à jour.
- [`../pipeline/src/rpf/link/referentiel.py`](../pipeline/src/rpf/link/referentiel.py) : lecture contrôlée, analyse des tutelles, règles d'affectation, génération d'un script SQL déterministe et compact (données en JSON, table temporaire). Commande `rpf referentiel perimetre` ([`../pipeline/src/rpf/cli.py`](../pipeline/src/rpf/cli.py)). Tests [`../pipeline/tests/test_referentiel.py`](../pipeline/tests/test_referentiel.py) (11 tests ; 36 au total, tous verts).
- **Chargement sur Neon `production`** (connecteur Neon, une transaction, insertions seulement) : établissement `UPSACLAY`, 4 échelles, 273 nœuds (15 de [`../config/perimetres.yaml`](../config/perimetres.yaml) et 258 nœuds LABO), 258 organisations, 548 rattachements, 71 entrées `perimetre_ambigu` en file de revue.
- **Contrôle** : empreintes MD5 calculées en base (tri binaire) et localement depuis la source, identiques pour les laboratoires et leurs nœuds (`c36b0efdc36a2722a8b8558347a38cda`) et pour la file de revue (`32affca71d992d8f4a33dfb9f74c700e`).
- Documentation : [`../docs/perimetres.md`](../docs/perimetres.md) (table utilisée, règles, cas en revue), [`../config/perimetres.yaml`](../config/perimetres.yaml), [`../docs/architecture.md`](../docs/architecture.md), [`../CLAUDE.md`](../CLAUDE.md), [`../todo-list.md`](../todo-list.md).

## Règles d'affectation

Règles explicites tirées des définitions de [`../config/perimetres.yaml`](../config/perimetres.yaml) ; aucune affectation sans règle :

- `LABO-<rnsr>` : tout RNSR valide (258) ;
- `GE-COMPOSANTES-PE` : tutelle Université Paris-Saclay (EPE), quel que soit le rôle (110) ;
- `GE-UMR-UVSQ-UEVE` : tutelle UVSQ ou Évry et au moins une tutelle organisme (31) ;
- `GE-UNITES-PROPRES-ORGANISMES` : « Unité propre » à tutelles toutes organismes (56) ;
- `GE-ETAB-COMPOSANTES` et `ETAB-*` : tutelle AgroParisTech (16), CentraleSupélec (14), ENS Paris-Saclay (17), Institut d'Optique (1) ; 45 structures ;
- facultés (`PE-FAC-*`) : aucune donnée dans la table, nœuds créés et vides.

## Décisions

- **D-06 (porteur)** : source de vérité des laboratoires et de leurs rattachements = table S56.
- **D-14 (demandée au porteur)** : affectation des 66 structures sans règle GE (unités propres UVSQ / Évry 23, unités mixtes entre organismes 11, unités mixtes université sans organisme 4, sans tutelle 28) et source du rattachement aux facultés  ; statut des 4 structures dont la validation DiReV du 19/11/2026 n'est pas close (détail interne en base, `review_queue`).

## Sources consultées

- S56 : <https://github.com/RJMILLMAN/OpenAlex-PartenairePrive/blob/main/data/export/cdp/laboratoires.csv> et son dictionnaire <https://github.com/RJMILLMAN/OpenAlex-PartenairePrive/blob/main/data/export/Dictionnaire.md>

## Points ouverts / suite

- D-14 : décisions par catégorie, puis insertion des rattachements correspondants (sans migration de schéma) et clôture des entrées de revue.
- TREATMIND : RNSR « A créer par le CEA », structure non chargée ; à reprendre quand le RNSR existera.
- M1.3 à M1.5 : financeurs, institutions (tutelles avec SIREN / ROR / PIC, ce qui permettra de remplir `organization_relation` à partir des tutelles de S56), dispositifs.
