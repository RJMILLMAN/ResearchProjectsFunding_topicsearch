# 0064 · 2026-12-16 · DoD de M2 : commande unique de reconstruction (rpf reconstruire, D-35)

- **Jalon / tâches** : M2 (DoD), nouvelle tâche M2.9 ; D-35
- **Commit** : « DoD de M2 : commande unique de reconstruction (rpf reconstruire, D-35) » (Journal: 0064)

## Contexte

Il restait un critère à la *Definition of Done* de M2 : « une commande unique reconstruit la base depuis zéro ». La base de production a été construite par morceaux :
- le schéma puis huit migrations ;
- les quatre référentiels, produits en scripts SQL puis appliqués à la main par le connecteur Neon (journaux 0009 à 0016) ;
- trois ingestions successives du lot 1 le 15/12/2026.

Aucune commande ne refaisait tout cela à la suite. Le porteur a précisé la différence avec l'actualisation régulière, qui garde la base et y ajoute ce qui change (action `ingestion`, planifiée en M4). La reconstruction prouve que la base se refait à partir du dépôt, des fichiers bruts archivés et du référentiel privé du périmètre.

Constats préalables :
- les droits de l'application (rôle `rpf_lecture_vues`) n'existaient que dans les migrations 0002, 0003, 0007 et 0008, pas dans [`schema.sql`](../db/schema.sql) ;
- le périmètre dépend de S56, fichier du dépôt privé ;
- la version `brut-lot-1-49564767665` (dernière ingestion de la production) contient les 7 sources, les compléments S27 et S60 et le manifeste `archives.json`, téléchargeables depuis la session par l'API GitHub ;
- une reconstruction sur une branche Neon temporaire aurait écrit environ 700 Mo, alors que la production en occupe 765 pour une limite de 1 Go par branche.

## Décisions

- **D-35** (proposée par l'agent, **validée par le porteur le 16/12/2026** en trois points, tels que formulés) :
  1. `rpf reconstruire` refuse toute base non vide, ce qui protège la production par construction. Elle enchaîne :
     - le schéma, puis les droits sans mot de passe ;
     - les quatre référentiels, contrôlés en base ;
     - le lot 1, relu depuis une version GitHub (`--depuis-version`) ou téléchargé chez les producteurs ;
     - les doublons, le rattachement, les vues et le rapport de couverture.

     Les thèmes (D-32) et les traductions (D-34) restent hors de la commande.
  2. S56 est lu **en lecture seule** dans OpenAlex-PartenairePrive. L'agent n'a récupéré que `laboratoires.csv`, par l'API, dans un dossier temporaire de la session : pas de clone, aucune copie dans ce dépôt, aucune modification du dépôt privé. Empreinte SHA-256 identique à celle du code (`94d1a7b8…`).
  3. L'action GitHub `reconstruction` est renvoyée à plus tard (parking lot). Elle demande deux secrets créés par le porteur. Cette session s'est limitée à la commande et à sa vérification locale.

## Réalisé

- [`db/droits.sql`](../db/droits.sql) : rôle `rpf_lecture_vues` sans connexion (créé s'il manque), lecture des 12 vues `app_*`, exécution de `app_assistant_compter`. Le rôle `rpf_app_lecture` reçoit `rpf_lecture_vues` s'il existe déjà ; il n'est jamais créé par le script. Les droits sont les mêmes que ceux relevés en production.
- [`reconstruction.py`](../pipeline/src/rpf/reconstruction.py) :
  - garde-fou de la base vide ;
  - schéma et droits ;
  - référentiels avec contrôle : empreintes MD5 des financeurs, des institutions et des dispositifs ; comptes du périmètre comparés aux statistiques du script ;
  - restauration d'une version GitHub (décompression, empreinte de l'original vérifiée sauf pour les deux fichiers partenaires de l'ANR archivés sans leurs colonnes nominatives) ;
  - chargement du lot 1 dans l'ordre de priorité ;
  - doublons, rattachement, vue de recherche, rapport ;
  - `bilan()`, des requêtes de comptage qui servent à comparer deux bases.
- [`ingest.py`](../pipeline/src/rpf/ingest.py) : la préparation d'une source sort de `cmd_ingest`, pour que `rpf ingest` et `rpf reconstruire` partagent le même code. Le comportement de `rpf ingest` est inchangé.
- [`cli.py`](../pipeline/src/rpf/cli.py) : commande `rpf reconstruire` (`--perimetre-source`, `--depuis-version`, `--travail`, `--rapport`, `--tous-les-projets-ue`). Une erreur est affichée à travers `redact`.
- [`test_reconstruction.py`](../pipeline/tests/test_reconstruction.py), 4 tests :
  - les droits couvrent toutes les vues `app_*` du schéma, sans point-virgule dans les commentaires ni mot de passe ;
  - restauration simulée d'une version, et refus d'une empreinte inattendue ;
  - sur base de test : schéma, droits, référentiels avec deux structures fictives à la place de S56, puis refus de la commande entière sur la base remplie, sans rien écrire.
- Documentation :
  - [`docs/reconstruction.md`](../docs/reconstruction.md) : procédure et résultat de la vérification ;
  - [`todo-list.md`](../todo-list.md) : D-35, M2.9, état de la DoD, deux entrées au parking lot ;
  - [`handoff.md`](../handoff.md) ;
  - [`CLAUDE.md`](../CLAUDE.md) (commande) ;
  - [`.gitignore`](../.gitignore) (`data/reconstruction/`).
- **Contrôles** : 123 tests du pipeline passent avec la base locale, Ruff sans erreur. L'application n'est pas modifiée.

## Vérification de la DoD

La reconstruction complète a tourné sur une base PostgreSQL 16 locale vide, depuis `brut-lot-1-49564767665`, en une dizaine de minutes : 22 fichiers restaurés, dont 20 vérifiés par empreinte. Elle a été comparée à la production **en lecture seule** (connecteur Neon, requêtes `SELECT` seulement).

**Identiques** :
- empreintes des financeurs (`2e36d241…`), des institutions (`b15d0418…`) et des dispositifs (588, `1832cce6…`) ;
- 258 laboratoires, 628 rattachements, 276 nœuds, 274 organisations ;
- projets par financeur et par source retenue (44 648) ;
- participations : 296 500, dont 7 016 rattachées et 815 fusionnées, avec la même répartition par méthode ;
- empreintes ligne à ligne des participations, de leur provenance et de la file de revue ouverte (10 doublons probables, 9 705 participations, 7 cas de périmètre) ;
- projets par échelle UPSACLAY : 4 856 au grand établissement, 1 369, 542 et 3 980 ;
- vue de recherche : 5 396 lignes ;
- titres, dispositifs, dates, coûts, DOI et résumés des projets ;
- [rapport de couverture](../docs/rapport-couverture-lot1.md) identique, date mise à part.

**Écarts expliqués, aucun ne vient d'une correction faite à la main** :
- **Historique de la revue** : la production garde 470 participations et 64 cas de périmètre en statut `resolu`, venus des chargements successifs. Une reconstruction n'a pas d'historique.
- **Aide des projets européens** :
  - identique au centime près ;
  - au-delà, le connecteur PCRI additionne des montants en virgule flottante : 1 345 projets ont des décimales au-delà du centime en production, contre 230 après la reconstruction, pour un écart inférieur au centime par projet ;
  - l'arrondi au centime au staging est au parking lot, parce qu'il modifierait les montants en base.
- **Ordre des colonnes** : les migrations ajoutent les colonnes en fin de table. Les tables, les colonnes et les types sont identiques.

**Non vérifié** : le mode « téléchargement chez les producteurs », impossible depuis la session (data.anr.fr, static.data.gouv.fr et data.enseignementsup-recherche.gouv.fr bloqués). Il reprend les connecteurs de l'action `ingestion`.

Avec les critères déjà atteints en M2.7 (rapport par source, 90 % des labos pilotes, thème handicap, financeurs privés), **la DoD de M2 est vérifiée**. La clôture du jalon reste à confirmer par le porteur ; M4 n'est pas ouvert.

## Sources consultées

- [S56](../docs/sources.md#s56) : `laboratoires.csv`, lu en lecture seule, empreinte vérifiée.
- Versions GitHub du dépôt (fichiers bruts du lot 1, D-13) : https://github.com/RJMILLMAN/ResearchProjectsFunding_topicsearch/releases/tag/brut-lot-1-49564767665

## Points ouverts / suite

- Clôture de M2, à confirmer par le porteur.
- Parking lot : action GitHub `reconstruction` (D-35, point 3) ; arrondi au centime des aides PCRI.
- Une migration future qui ajoute un droit doit aussi le reporter dans `db/droits.sql` ; le test des droits le signale pour les vues `app_*`.
