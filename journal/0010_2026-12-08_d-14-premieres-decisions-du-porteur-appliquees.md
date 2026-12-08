# 0010 · 2026-12-08 · D-14 : premières décisions du porteur appliquées

- **Jalon / tâches** : M1.2 (avancée, non close) ; décision D-14 partiellement prise (voir [`../todo-list.md`](../todo-list.md))
- **Commit** : « D-14 : premières décisions du porteur appliquées » (`Journal: 0010`)

## Contexte

Réponses du porteur du 08/12/2026 sur les 71 cas en revue du chargement UPSACLAY ([journal 0009](0009_2026-12-08_m1-2-perimetre-upsaclay-charge-depuis-s56-d-06.md)) : rechercher les facultés et vérifier les unités UVSQ / Évry dans le référentiel CRISalid ; une unité partagée entre institutions du GE fait partie du GE ; conserver les unités mixtes UVSQ / Évry à partenaire hors périmètre en consignant le besoin de vérification ; appliquer la dernière validation DiReV.

## Réalisé

- **Facultés** : le référentiel CRISalid du projet OpenAlex-PartenairePrive ([S57](../docs/sources.md#s57), lu par la fonction de lecture du projet source, `lire_crisalid()`) contient 7 institutions, 18 graduate schools, 7 fédérations et 235 unités, **aucune faculté** ; aucune autre table du dépôt source ne donne ce rattachement (les mentions de « Faculté » des exports sont des chaînes d'affiliation de publications). Les nœuds `PE-FAC-*` restent vides.
- **Unités propres UVSQ / Évry (23)** : CRISalid confirme une tutelle unique, UVSQ (`E_01`) ou Évry (`E_02`). Aucune affectation GE ajoutée : la réponse du porteur confirme l'identification, l'affectation reste à préciser.
- **Unités mixtes entre organismes (11)** : nouveau nœud `GE-UMR-ORGANISMES` dans [`../config/perimetres.yaml`](../config/perimetres.yaml) ; CRISalid confirme des tutelles organismes (CEA, CNRS, Inserm, INRAE, Inria, ONERA, IHES), parfois avec un partenaire hors périmètre.
- **Unités mixtes UVSQ / Évry à partenaire hors périmètre (4)** : rattachées à `GE-UMR-UVSQ-UEVE`, entrée de revue maintenue ouverte « à vérifier ».
- **Validation DiReV** : d'après le suivi du projet source (décision du porteur du 25/11/2026 : la dernière validation DiReV, du 19/11/2026, fait foi), « en attente » ne concerne que le sigle de deux structures au RNSR (appartenance validée) ; « suppression validée » concerne deux structures fermées, marquées inactives et conservées pour l'historique des projets. Les 4 entrées de revue sont résolues.
- [`../pipeline/src/rpf/link/referentiel.py`](../pipeline/src/rpf/link/referentiel.py) et tests (13 tests ; 38 au total) : règles mises à jour pour qu'un rechargement complet reproduise exactement l'état de la base.
- **Base Neon `production`** (une transaction) : 1 nœud, 15 rattachements, 2 structures inactives, 15 entrées de revue résolues, libellés des entrées ouvertes précisés. État : 274 nœuds, 563 rattachements, 56 entrées ouvertes.
- **Contrôle** : empreintes MD5 identiques entre la base et le résultat attendu du code (`cbfba4791f554780e106f24fd46bfab9` pour les laboratoires, nœuds et statut actif ; `213a580b4dfb51c4fe3459b594cee864` pour les entrées ouvertes).
- Documentation : [`../docs/perimetres.md`](../docs/perimetres.md), [`../config/sources.yaml`](../config/sources.yaml) (S57) et [`../docs/sources.md`](../docs/sources.md), [`../todo-list.md`](../todo-list.md).

## Décisions

- **D-14 (porteur, partielle)** : unités mixtes entre organismes dans le GE ; unités mixtes UVSQ / Évry à partenaire hors périmètre conservées à vérifier ; dernière validation DiReV appliquée.
- **Restent à décider** : affectation GE des 23 unités propres UVSQ / Évry ; traitement des 28 structures sans tutelle dans S56 ; source du rattachement aux facultés.

## Sources consultées

- S56 : <https://github.com/RJMILLMAN/OpenAlex-PartenairePrive/blob/main/data/export/cdp/laboratoires.csv>
- S57 : <https://github.com/RJMILLMAN/OpenAlex-PartenairePrive/blob/main/data/referentiel/structures_crisalidin.csv>
- S48 (RNSR, structures actives) : <https://data.enseignementsup-recherche.gouv.fr/api/explore/v2.1/catalog/datasets/fr-esr-structures-recherche-publiques-actives/records>, une requête aboutie (AVIZ : tutelles Inria et Université Paris-Saclay)

## Points ouverts / suite

- **Accès réseau** : `data.enseignementsup-recherche.gouv.fr` coupe les connexions à travers le proxy de l'environnement de travail (« tunnel closed », 4 requêtes sur 5 en échec le 08/12/2026) ; le contrôle RNSR des 28 structures sans tutelle est suspendu, à reprendre quand l'accès est stable.
- Choisir l'affectation GE des 23 unités propres UVSQ / Évry et fournir une source pour les facultés (ou décider de leur remplacement par les graduate schools, présentes dans S56 et S57).
