# 0068 · 2026-12-16 · M3.7 (1/2) : requêtes versionnées calculées par le pipeline, migration 0009 préparée

- **Jalon / tâches** : M3.7 (requête « handicap » dans l'application, première partie) ; D-17 appliquée
- **Commit** : « M3.7 (1/2) : requêtes versionnées calculées par le pipeline, migration 0009 préparée » (Journal: 0068)

## Contexte

M3.7 doit brancher la requête versionnée [`handicap.yaml`](../config/requetes/handicap.yaml) dans l'application, avec la question d'exemple de la DGSA (2022-2026) et l'export de la liste. La DoD de M3 demande que la recherche au périmètre du grand établissement redonne la liste du rapport de couverture : 85 projets, dont 31 en confiance haute.

**Premier essai, écarté.** L'application appliquait elle-même les termes, par deux expressions régulières PostgreSQL (titre et mots-clés, résumé). Le résultat était exact : 85 et 31, avec une liste identique au pipeline sur la base locale et en production (empreinte `7bce65a6…`). Mais le calcul prend **38,6 s en production** (EXPLAIN ANALYZE en lecture seule) : l'expression régulière passe sur les 44 648 projets de la base avant le filtre de l'application. C'est au-delà des 15 s permises par requête. Mettre le calcul en cache ne règle pas le premier affichage. D'autres écritures du motif (`\m…\M`, casse traitée à part, préfiltre `ILIKE`) ne sont pas plus rapides.

**Solution retenue.** Le pipeline calcule les projets de chaque requête avec le code du rapport de couverture et les range dans une table. L'application filtre sur une vue.

## Réalisé

- [Migration 0009](../db/migrations/0009_m37_requetes_versionnees.sql), reportée dans [`schema.sql`](../db/schema.sql) et [`droits.sql`](../db/droits.sql) :
  - table `project_thematic_match` (requête, projet, confiance, blocs, empreinte des termes, date du calcul) ;
  - vue `app_requete_projet`, en lecture pour `rpf_lecture_vues`.
- [`requetes.py`](../pipeline/src/rpf/requetes.py) et commande `rpf requetes appliquer` :
  - calcul sur tous les projets de l'application, avec `rpf.rapport.appliquer` ;
  - chaque requête est remplacée en une transaction.
- [`rapport.py`](../pipeline/src/rpf/rapport.py) : un seul motif compilé par bloc et par liste de termes, au lieu d'un motif par terme.
  - Le calcul passe de 73 s à 8 s.
  - Résultat identique, bloc par bloc, sur les 5 396 projets de l'application (comparaison faite sur la base locale) et sur des textes de test.
- [Workflow](../.github/workflows/ingest.yml) : étape `rpf requetes appliquer` après les vues à chaque ingestion, et action manuelle `requetes` pour le premier remplissage.
- [`reconstruction.py`](../pipeline/src/rpf/reconstruction.py) : même étape dans la reconstruction depuis zéro (D-35).
- [`render_requetes_app.py`](../scripts/render_requetes_app.py) : génère `app/src/lib/requetes-versionnees.json` (codes, libellés, empreintes, termes) pour l'application. La [CI](../.github/workflows/ci.yml) vérifie qu'il est à jour.
- [`test_requetes_appliquer.py`](../pipeline/tests/test_requetes_appliquer.py), 4 tests :
  - motif par bloc équivalent à la recherche terme par terme ;
  - confiance haute et faible ;
  - calcul ;
  - écriture qui remplace la requête, sur une base de test.

## Vérification

- **Base locale reconstruite** : migration appliquée, puis `rpf requetes appliquer` en 8 s. Résultat : 93 projets de l'application, dont 85 au grand établissement et 31 en confiance haute, avec la même empreinte de liste qu'en production.
- **Branche Neon temporaire** (`br-cold-salad-bg7jedzi`, créée depuis la production) :
  - migration appliquée et les 93 lignes insérées ;
  - 85 projets au périmètre, dont 31 en confiance haute ;
  - `rpf_lecture_vues` lit la vue, mais pas la table ;
  - 64 ko.
- **Tests** : 138 tests du pipeline et Ruff sans erreur.

## Décisions

- Aucune nouvelle D-xx : c'est un choix de mise en œuvre de M3.7.
- **Accord du porteur demandé le 16/12/2026** pour trois actions : la migration 0009 en production, l'action `requetes` (93 lignes écrites), puis le déploiement de l'application.

## Sources consultées

- Aucune nouvelle source.

## Points ouverts / suite

- M3.7 (2/2), après l'accord du porteur :
  - application de la migration en production et remplissage ;
  - partie application, prête mais hors de ce commit : filtres « Thème » et « Confiance », exemple de la DGSA, en-têtes, exports.
- Avant le lundi 21/12/2026 : la migration doit être appliquée. Sinon, l'étape `rpf requetes appliquer` de l'exécution planifiée échouera après le chargement, qui sera lui fait, et l'alerte se déclenchera.
