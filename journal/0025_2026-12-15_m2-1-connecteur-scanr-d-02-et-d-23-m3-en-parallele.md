# 0025 · 2026-12-15 · M2.1 connecteur scanR, D-02 et D-23 (M3 en parallèle)

- **Jalon / tâches** : M2.1 (faite) ; D-02 et D-23 décidées ; M3.1 débloquée ([`todo-list.md`](../todo-list.md))
- **Commit** : « M2.1 : connecteur scanR ; D-02 et D-23 décidées », pied `Journal: 0025`

## Contexte

Le porteur a pris trois décisions le 15/12/2026 :
- D-02 : l'usage est non commercial. Le projet est sans but lucratif, la page est partagée de façon ciblée, et c'est une preuve de concept pour obtenir ensuite un financement ;
- poursuivre M2.1 ;
- commencer M3 tout de suite, pour améliorer l'application par itérations.

## Réalisé

- [`pipeline/src/rpf/connectors/scanr.py`](../pipeline/src/rpf/connectors/scanr.py) interroge l'index `scanr-projects` sur les structures du périmètre.
  - Structures retenues : RNSR des laboratoires, lus en base, et identifiants Paysage des 9 établissements du site, sans les organismes nationaux (D-21).
  - Pagination par `search_after` ; manifeste avec l'empreinte de la requête.
  - Le champ `persons` n'est jamais demandé : liste fermée de champs, vérifiée par test, et aucun nom de personne dans le brut téléchargé.
  - Table explicite des types scanR vers les financeurs ; période D-05.
- `rpf ingest --source S01` lit le périmètre en base dans GitHub Actions, ou un CSV avec `--structures` en local.
- [`test_connector_scanr.py`](../pipeline/tests/test_connector_scanr.py) : 3 tests. La suite compte 74 tests.
- Mesures du 15/12/2026 : [`docs/modele-donnees.md`](../docs/modele-donnees.md#staging-scanr-m21).
  - 4 714 projets trouvés, dont 4 306 retenus.
  - Apport pour D-21 : 204 projets Horizon Europe rattachés à un laboratoire.
- D-02 et D-23 sont consignées et M3.1 est débloquée. Le parking lot reçoit les quatre types scanR sans financeur au référentiel.

## Décisions

- **D-02 décidée** : usage non commercial, le plan Vercel gratuit (Hobby) est conservé.
- **D-23 décidée** : M3 avance en parallèle de M2. C'est une exception à la règle 1 de la section 0, et rien n'est retiré de M2.

## Sources consultées

- scanR : https://scanr.enseignementsup-recherche.gouv.fr/api/scanr-projects/_search (S01, Licence Ouverte)

## Points ouverts / suite

- M3.1, première itération de l'application, dans le commit suivant.
- M2.4, chargement en base : migration, puis chargement des projets staging depuis GitHub Actions.
