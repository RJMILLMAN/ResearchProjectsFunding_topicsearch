# 0014 · 2026-12-14 · M1.3 : référentiel des financeurs chargé

- **Jalon / tâches** : M1.3 cochée (voir [`../todo-list.md`](../todo-list.md)) ; prochaine tâche M1.4
- **Commit** : « M1.3 : référentiel des financeurs chargé » (`Journal: 0014`)

## Contexte

Tâche M1.3 du jalon actif : charger la table `funder` depuis [`../config/financeurs.yaml`](../config/financeurs.yaml) (33 entrées, identifiants OpenAlex, Crossref, ROR, OpenAIRE relevés le 07/12/2026).

## Réalisé

- **Granularité, sans décision nouvelle** : la clé de projet est déjà fixée par [`../docs/dedoublonnage.md`](../docs/dedoublonnage.md) et [`../pipeline/src/rpf/dedup/keys.py`](../pipeline/src/rpf/dedup/keys.py) (sous-programmes UE sur `EC`, PIA opéré par l'ANR sur `ANR`). La table `funder` reçoit donc une ligne par financeur canonique (26) ; les 7 entrées de programme (H2020, Horizon Europe, deux ERC, MSCA, EIC, PIA) sont des alias, gardés dans la configuration avec leurs identifiants et destinés à `funding_instrument` en M1.5.
- [`../config/financeurs.yaml`](../config/financeurs.yaml) : champs `code` (identifiant stable) et `financeur_canonique` ajoutés à chaque entrée, rien d'autre modifié.
- [`../pipeline/src/rpf/link/funders.py`](../pipeline/src/rpf/link/funders.py) : validation (codes uniques, canonique existant et cohérent avec la clé de dédoublonnage, périmètre connu), lignes de la table (`country` FR ou EU d'après le périmètre, ROR sans préfixe, vides à `null`), script `insert ... on conflict do update` rejouable, empreinte MD5 identique à celle calculée en base. Commande `rpf referentiel financeurs`.
- [`../pipeline/tests/test_funders.py`](../pipeline/tests/test_funders.py) : 5 tests (alias, clé de projet commune aux programmes UE, lignes, rejet d'un canonique inconnu, script). 49 tests au total, `ruff` sans remarque.
- **Base Neon `production`** : script exécuté deux fois dans une même transaction (rejouable sans erreur), puis contrôle : 26 lignes, empreinte `2e36d24162fce227777ccd641da60e28` identique en base et dans le code.
- Documentation : [`../docs/modele-donnees.md`](../docs/modele-donnees.md) (section « Référentiel des financeurs »), [`../handoff.md`](../handoff.md), [`../CLAUDE.md`](../CLAUDE.md), [`../todo-list.md`](../todo-list.md).

## Décisions

- Aucune décision D-xx nouvelle : la règle appliquée découle des clés de dédoublonnage déjà documentées.

## Sources consultées

- Configuration versionnée uniquement ([`../config/financeurs.yaml`](../config/financeurs.yaml)) ; aucun appel externe.

## Points ouverts / suite

- FEDER porte le même ROR que la Commission européenne (`00k4n6c32`) dans la configuration : à garder en tête lors du rattachement par ROR (M2.6), le ROR seul ne suffit pas à distinguer les deux.
- SGPI / France 2030 n'a aucun identifiant : ses projets arriveront par les opérateurs (ANR, Bpifrance, ADEME), la source S19 restant hors périmètre.
- M1.4 : charger les institutions.
