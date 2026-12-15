# 0041 · 2026-12-15 · D-31 successions RNSR des structures fermées

- **Jalon / tâches** : M2.6, M2.7 ([`todo-list.md`](../todo-list.md))
- **Commit** : « D-31 successions RNSR des structures fermées », pied `Journal: 0041`

## Contexte

Préparation du rapport de couverture (M2.7), contrôle croisé des laboratoires pilotes (C2N, LSCE, I2BC, MICALIS), avec pour référence les noms publiés par les sources :
- le taux de rattachement dépasse 95 % pour les quatre laboratoires ;
- en revanche, 114 participations des prédécesseurs de C2N (LPN et IEF, 2012-2019) ne sont pas rattachées, car le référentiel ne connaît que les laboratoires actuels ; 79 portent le RNSR exact du laboratoire fermé.

Le porteur a désigné l'historique du RNSR. Le répertoire complet du RNSR (S48, jeu `fr-esr-repertoire-national-structures-recherche`) publie le successeur, le type et l'année de succession : l'IEF (199812947L) et le LPN (198419310N) ont été intégrés à C2N (201622200R) en 2017. L'historique annuel ne publie pas de succession (champs parent et enfant vides).

## Réalisé

- [`successions.py`](../pipeline/src/rpf/link/successions.py) et `rpf referentiel successions` : table nationale des successions, chaîne des descendants (arrêt sur boucle, 10 maillons au plus).
- [`participations.py`](../pipeline/src/rpf/link/participations.py) : règle 1 bis, méthode `rnsr_successeur`, confiance 0,95, rang entre le RNSR exact et le SIREN.
- Workflow d'ingestion : action `successions-rnsr` (table affichée dans le journal, data.enseignementsup-recherche.gouv.fr étant coupé dans la session cloud) et action `rattachement` (`rpf link` puis `rpf db refresh`, sans téléchargement).
- Tests : cas de succession en deux maillons dans [`test_link.py`](../pipeline/tests/test_link.py), [`test_successions.py`](../pipeline/tests/test_successions.py). La suite compte 91 tests.

## Décisions

- **D-31 décidée** (porteur, 15/12/2026) : rattachement par l'historique du RNSR.

## Sources consultées

- Répertoire national des structures de recherche (S48) : https://www.data.gouv.fr/datasets/repertoire-national-des-structures-de-recherche-rnsr et historique annuel https://www.data.gouv.fr/datasets/repertoire-national-des-structures-de-recherche-historique-annuel

## Points ouverts / suite

- Lancer `successions-rnsr`, versionner la table, puis `rattachement`, et mesurer l'effet dans le rapport de couverture.
