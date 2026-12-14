# 0013 · 2026-12-14 · D-07, D-08, D-15 à D-17 : décisions du porteur appliquées

- **Jalon / tâches** : M1 actif (inchangé) ; M7.1 cochée ; M3.7, M8.1 bis, M9.5 ajoutées ; DoD de M2, M3 et M8 complétées (voir [`../todo-list.md`](../todo-list.md))
- **Commit** : « D-07, D-08, D-15 à D-17 : décisions du porteur appliquées » (`Journal: 0013`)

## Contexte

Réponses du porteur du 14/12/2026 aux propositions du [journal 0012](0012_2026-12-14_handoff-et-validation-provisoire-des-perimetres.md) : D-15, D-16 et D-17 validées ; D-07 validée, avec demande de déterminer le modèle et l'intégration ; la présentation du 10/12/2026 est désignée comme modèle institutionnel (D-08). Il transmet le classeur du recensement bibliométrique « handicap » (extraction du 25/11/2026) et les documents de cadrage de la définition du domaine.

## Réalisé

- **D-17** :
  - requête versionnée [`../config/requetes/handicap.yaml`](../config/requetes/handicap.yaml), reprise à l'identique de l'onglet « Requêtes » du classeur (sept blocs B1 à B6 et C2, 222 termes de titre et 177 expressions de résumé) ; contrôle à l'extraction : la liste reconstruite redonne chaque chaîne source, guillemets et espaces mis à part ;
  - règles reprises du classeur : titre et mots-clés sur les termes larges, résumé sur les expressions strictes, confiance faible quand seul le résumé correspond ; les exclusions manuelles du recensement sont signalées mais pas encore formalisées ;
  - module [`../pipeline/src/rpf/themes.py`](../pipeline/src/rpf/themes.py) (chargement et empreinte) et [`../pipeline/tests/test_requetes.py`](../pipeline/tests/test_requetes.py) : structure, absence de doublon, empreinte figée `89c64d39…`, source de définition cataloguée ;
  - source [S58](../docs/sources.md#s58) (pages handicap et recherche autour du handicap, schéma directeur handicap 2025-2030) ; l'axe 4, action 1 du schéma prévoit un recensement annuel des recherches du domaine ;
  - DoD de M2 et de M3, tâches M3.7, M5.2, M6.4 et DoD de M8 complétées ; parking lot : deux idées promues.
- **D-16** : DoD de M2 (financeurs privés connus sans source ouverte listés) et M5.2 (part privée chiffrée via S04 et S05).
- **D-15** : Île-de-France seule jusqu'à M9 ; tâche M9.5 (gabarit de périmètre régional).
- **D-07** : [`../docs/interface-conversationnelle.md`](../docs/interface-conversationnelle.md). Open WebUI comme hôte MCP (Ollama n'a pas de client MCP), serveur MCP du projet en lecture seule exposant des outils paramétrés sur les vues `mart_*` plutôt qu'un accès SQL libre. Modèle par défaut Ministral 3 14B Instruct (Apache 2.0, appel de fonctions natif, 24 Go de VRAM en FP8, environ 9 Go en Q4), challenger Qwen4-35B-A3B (Apache 2.0, publié le 04/12/2026, 36-37 Go avec le paquet Ollama par défaut), Mistral Small 4 écarté (trop lourd) ; choix confirmé par un banc d'essai de questions de référence en M8.1.
- **D-08** : [`../app/templates/modele_paris-saclay.pptx`](../app/templates/modele_paris-saclay.pptx), dérivé de la présentation du 10/12/2026 : deux diapositives types (couverture, graphique), textes remplacés par des gabarits, graphiques, notes et image orpheline retirés, métadonnées et nom du thème neutralisés (aucune donnée du recensement dans le fichier versé, vérifié par recherche dans toutes les parties du paquet) ; charte décrite dans [`../app/templates/README.md`](../app/templates/README.md).
- [`../handoff.md`](../handoff.md) mis à jour. Tests : 44, `ruff` sans remarque.

## Décisions

- **D-07, D-08, D-15, D-16, D-17 (porteur, 14/12/2026)** : appliquées comme ci-dessus.
- **Demandé** : serveur d'hébergement de l'interface conversationnelle (DSI) ; règles d'exclusion manuelles du recensement (auteur du recensement).

## Sources consultées

- S58 : <https://www.universite-paris-saclay.fr/vie-de-campus/handicap/propos-du-handicap-luniversite-paris-saclay>, <https://www.universite-paris-saclay.fr/vie-de-campus/handicap/recherche-autour-du-handicap>, <https://www.universite-paris-saclay.fr/sites/default/files/2026-03/Sch%C3%A9ma%20directeur%20handicap_VF_charte.pdf>
- Classeur interne `handicap_recherche_GE_2022-2026_20261125.xlsx` (SHA-256 `03ac16f3…7855`, non versé)
- Outils (D-07) : <https://docs.openwebui.com/features/extensibility/mcp/>, <https://huggingface.co/mistralai/Ministral-3-14B-Instruct-2512>, <https://x.com/Alibaba_Qwen/status/2128696912304062886>, <https://mistral.ai/news/mistral-small-4/>

## Points ouverts / suite

- M1.3 : charger les financeurs (jalon actif inchangé).
- Avant M8 : serveur d'hébergement ; revoir le choix de modèle au démarrage de M8.
- Formaliser les exclusions du recensement dans la requête versionnée, par décision journalisée.
