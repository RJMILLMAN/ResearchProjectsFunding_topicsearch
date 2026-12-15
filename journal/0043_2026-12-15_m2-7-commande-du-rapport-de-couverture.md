# 0043 · 2026-12-15 · M2.7 commande du rapport de couverture

- **Jalon / tâches** : M2.7, D-31 ([`todo-list.md`](../todo-list.md))
- **Commit** : « M2.7 commande du rapport de couverture », pied `Journal: 0043`

## Contexte

L'action `rattachement` (exécution 49572957564) a rejoué `rpf link` avec la table des successions. Résultat : 435 participations rattachées par succession (`rnsr_successeur`), aucun rattachement retiré. Le périmètre UPSACLAY passe de 4 542 à **4 856 projets**, et la vue de recherche compte 5 396 projets.

## Réalisé

- [`rapport.py`](../pipeline/src/rpf/rapport.py) et `rpf rapport couverture` produisent le rapport en Markdown :
  - sources ;
  - méthodes de rattachement ;
  - périmètre et proportions de D-21, D-25, D-26, D-27 et D-31 ;
  - unité de compte ;
  - contrôle croisé des laboratoires pilotes, avec pour référence indépendante les noms publiés ;
  - thème handicap, par la requête versionnée appliquée selon ses règles ;
  - financeurs privés sans source.
- Action `rapport-couverture` du workflow d'ingestion : le rapport est affiché dans le journal de l'exécution, sans écriture en base.
- Tests : [`test_rapport.py`](../pipeline/tests/test_rapport.py), règles de la requête handicap (mot entier, confiance), motif d'un laboratoire, rapport complet sur une base de test. Le test a révélé un défaut, corrigé : l'apostrophe typographique ne séparait pas les mots dans la normalisation des noms. La suite compte 95 tests.

## Décisions

- Aucune nouvelle.

## Sources consultées

- Aucune nouvelle.

## Points ouverts / suite

- Lancer `rapport-couverture` et versionner le rapport dans `docs/`.
