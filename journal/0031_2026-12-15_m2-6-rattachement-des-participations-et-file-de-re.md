# 0031 · 2026-12-15 · M2.6 rattachement des participations et file de revue

- **Jalon / tâches** : M2.6 (première version) ; D-25 et D-26 proposées ([`todo-list.md`](../todo-list.md))
- **Commit** : « M2.6 : rattachement des participations par identifiant exact et file de revue (D-21) », pied `Journal: 0031`

## Contexte

Le porteur a validé le lancement de M2.6 le 15/12/2026 : rattacher les participations aux laboratoires et établissements du périmètre par leurs identifiants, et mettre en file de revue les organismes nationaux sans laboratoire (D-21). Il a relancé l'ingestion `lot-1` pour corriger les DOI CORDIS.

## Réalisé

- [`pipeline/src/rpf/link/participations.py`](../pipeline/src/rpf/link/participations.py) et `rpf link` rattachent par identifiant exact.
  - Ordre de la chaîne documentée dans [`docs/perimetres.md`](../docs/perimetres.md#rattachement-des-participations-m26) : RNSR > SIREN > PIC > ROR > Paysage. Les identifiants sont lus dans ceux de toutes les sources de la participation.
  - D-21 : un organisme national reconnu sans laboratoire n'est pas rattaché et va en revue avec son motif. La règle s'applique à tous les financeurs, puisqu'un CNRS sans RNSR dans un projet ANR pose la même question qu'en Europe.
  - Des identifiants contradictoires vont en revue.
  - Un nom seul n'est jamais rattaché. S'il est identique au nom officiel d'une institution du référentiel, il est proposé en revue.
  - Un rattachement manuel n'est jamais modifié. La file est idempotente et les propositions devenues sans objet sont closes.
- Le workflow d'ingestion lance `rpf link` après `rpf dedup`.
- Tests : [`test_link.py`](../pipeline/tests/test_link.py) ajoute 2 tests, qui couvrent toutes les règles, l'idempotence et la clôture d'une proposition. La suite compte 82 tests.
- Essai sur une copie locale du premier chargement :
  - 5 717 participations rattachées ;
  - 4 266 projets dans le périmètre ;
  - 8 352 participations d'organismes nationaux sans laboratoire en revue, et 467 noms identiques proposés.
- Documentation : [`docs/perimetres.md`](../docs/perimetres.md#rattachement-des-participations-m26).

## Décisions

- **D-25 proposée** : établissements rattachés mais absents de `org_perimeter` (UVSQ, Université d'Évry, ComUE).
- **D-26 proposée** : table d'alias validée par le porteur pour les noms sans identifiant.

## Sources consultées

- Aucune nouvelle.

## Points ouverts / suite

- Appliquer `rpf link` en production une fois la seconde ingestion `lot-1` terminée, et consigner les mesures.
- M2.7 : rapport de couverture, test de D-03, couverture du thème handicap (D-17), financeurs privés sans source (D-16).
