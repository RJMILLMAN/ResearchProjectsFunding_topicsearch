# 0034 · 2026-12-15 · D-25 et D-26 appliquées : aliasing, méthode CRISalid

- **Jalon / tâches** : M2.6 (faite) ; M3.6, M7.2 et M8.3 (restitution) ; application, page Méthode ([`todo-list.md`](../todo-list.md))
- **Commit** : « D-25 et D-26 : universités associées et ex-ComUE au périmètre, table d'alias (méthode CRISalid) », pied `Journal: 0034`

## Contexte

Décisions du porteur du 15/12/2026 :
- **D-25** validée : ex-ComUE au nœud de signature générique, UVSQ et Université d'Évry dans un nœud dédié du grand établissement.
- **D-26** validée avec une précision : la validation humaine viendra en V2. En V1, l'aliasing est appliqué automatiquement en retenant la dernière appellation en date. Les choix de rattachement et la proportion à valider sont documentés pour le tableau de bord, la méthode et le PPT. Le porteur recommande de reprendre la méthode du consortium CRISalid, ou sa table d'alias si elle existe.
- Le porteur a relancé l'ingestion `lot-1` : exécution 49537711504, réussie en 6 min 38 s. Les 124 DOI CORDIS sont corrigés (0 incohérent), aucun projet nouveau, 10 doublons probables déjà en revue.

## Réalisé

- **CRISalid** : les 20 dépôts de l'organisation CRISalid-esr ont été parcourus et 4 ont été clonés pour lecture.
  - Aucune table d'alias n'existe pour les noms des sources de financement.
  - La méthode est explicite dans [crisalid-org-registry](https://github.com/CRISalid-esr/crisalid-org-registry) : registre fusionné ROR et UAI, avec un champ `aliases` alimenté par les alias ROR et les noms courts UAI.
  - Seule la méthode est reprise, aucune donnée n'est copiée. Catalogue : [S62](../docs/sources.md#s62).
- **D-26** :
  - [`aliases.py`](../pipeline/src/rpf/link/aliases.py) et `rpf referentiel alias` construisent [`alias_noms.csv`](../config/referentiels/alias_noms.csv), 90 alias, à partir de trois sources : les noms ROR des 15 institutions qui ont un ROR (lus le 15/12/2026), les noms officiels et sigles du référentiel, et les variantes fréquentes du lot 1 ([`alias_noms_frequents.yaml`](../config/referentiels/alias_noms_frequents.yaml) : 40 variantes, 5 exclusions motivées).
  - Dernière appellation en date : un nom partagé va à l'entité la plus récente, un ancien nom à l'entité qui l'a porté, et la colonne `appellation_retenue` donne l'entité active la plus récente.
  - Dans [`participations.py`](../pipeline/src/rpf/link/participations.py), l'alias d'un établissement du site donne un rattachement `alias_auto` (confiance 0,9, à valider en V2). L'alias d'un organisme national envoie en revue D-21 ; un centre du site a son propre motif, `organisme_national_centre_du_site`. Le motif `nom_identique_etablissement_du_site` disparaît : ses 467 propositions sont closes, puisque leurs participations sont désormais rattachées par alias.
- **D-25** :
  - nœud `GE-UNIVERSITES-ASSOCIEES` ajouté à [`config/perimetres.yaml`](../config/perimetres.yaml) ;
  - nœuds de l'ex-ComUE, de l'UVSQ et de l'Université d'Évry ajoutés dans [`upsaclay_institutions.yaml`](../config/referentiels/upsaclay_institutions.yaml), ce qui porte les rattachements à 16 au lieu de 12 ;
  - le test des institutions est mis à jour.
- Production, par le connecteur Neon :
  - nouveau nœud et 4 lignes `org_perimeter` ajoutés ;
  - `rpf link` rejoué avec les requêtes du module, paramètres inclus. Les résultats sont identiques à ceux de la copie locale.
- Chiffres à restituer, consignés dans [`docs/perimetres.md`](../docs/perimetres.md#chiffres-à-restituer-tableau-de-bord-page-méthode-diapositive-de-méthode-du-ppt) :
  - **4 542 projets dans le périmètre** ;
  - **177 (3,9 %) ne tiennent qu'à un alias, à valider** ;
  - 110 ne tiennent qu'à l'UVSQ ou à l'Université d'Évry ;
  - en revue, 8 819 participations nationales sans laboratoire et 889 participations de centres du site.
- Application :
  - la page Méthode présente les règles, les alias et le tableau des indicateurs ;
  - la page d'accueil annonce les 4 542 projets en base.
  - Construction et rendu vérifiés en local.
- Tâches M3.6 et M7.2 précisées (proportions de D-25 et D-26). La validation humaine des alias est inscrite au parking lot, pour la V2.
- Tests : `test_alias_table_rules` est ajouté et `test_link_rules` réécrit pour l'aliasing. La suite compte 84 tests.

## Décisions

- **D-25 décidée** et appliquée.
- **D-26 décidée** et appliquée, en automatique en V1 ; validation humaine en V2.

## Sources consultées

- Dépôts CRISalid-esr : https://github.com/orgs/CRISalid-esr/repositories?type=all et https://github.com/CRISalid-esr/crisalid-org-registry (S62)
- Registre ROR, API v2 : https://api.ror.org/v2/organizations/ (S50)

## Points ouverts / suite

- M2.7 : rapport de couverture, test de D-03, couverture du thème handicap (D-17), financeurs privés sans source (D-16), contrôle croisé sur des laboratoires pilotes.
- La prochaine ingestion rejouera `rpf link` avec la table d'alias : les résultats doivent rester identiques.
