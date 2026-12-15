# 0035 · 2026-12-15 · M3 tableau de bord DGSA : barre de filtres, vues app et rôle en lecture seule

- **Jalon / tâches** : M3.1 (connexion en lecture seule), M3.2, M3.3, M3.4 et M3.6 (premières versions sur la page d'accueil), M3.7 (recherche plein texte simple et export ; requête versionnée à venir), M3.8 (filtre d'années) ([`todo-list.md`](../todo-list.md))
- **Commit** : « M3 : page d'accueil en tableau de bord, barre de filtres dans l'adresse, vues app et rôle en lecture seule », pied `Journal: 0035`

## Contexte

Demande du porteur du 15/12/2026 : concevoir puis construire la page d'accueil en tableau de bord pour la DGSA. Elle comprend une barre de filtres commune inscrite dans l'adresse (périmètre, période, financeur, dispositif ou type, rôle) et le parcours vue d'ensemble → financeur et dispositif → thématiques → liste → fiche projet. Un encart « Poser une question » sans modèle de langage prépare M8. Inspiration : les tableaux de bord de data.anr.fr ([S60](../docs/sources.md#s60)).

Contrôle du périmètre :
- M3 avance en parallèle de M2 (D-23) ;
- les décisions D-03, D-04 et D-11 bloquaient la vue d'ensemble, et le rôle SQL en lecture seule bloquait M3.1 ;
- elles ont été obtenues avant de coder ce qui en dépend.

## Réalisé

- **Conception** : [`docs/tableau-de-bord.md`](../docs/tableau-de-bord.md) décrit les paramètres de l'adresse, le parcours, la vue d'ensemble, les limites des données affichées, l'encart de questions, l'accès aux données et les lots.
- **Rôle en lecture seule (M3.1)** :
  - Le rôle `rpf_lecture` créé par le porteur dans la console Neon hérite de `neon_superuser`. Ce droit a été accordé par l'administrateur de Neon, et le propriétaire de la base ne peut pas le retirer. Le rôle peut donc écrire dans toutes les tables et ne convient pas.
  - La migration [`0002_m31_vues_application.sql`](../db/migrations/0002_m31_vues_application.sql) a été essayée sur une branche temporaire, puis appliquée sur `production` avec l'accord du porteur. Elle crée dix vues `app_*`, le rôle `rpf_lecture_vues` (sans connexion, `SELECT` sur ces vues seulement) et le rôle `rpf_app_lecture` (connexion, lecture seule, 15 s par requête, sans mot de passe).
  - Le porteur fixe lui-même le mot de passe, met à jour `DATABASE_URL_LECTURE` dans Vercel et supprime `rpf_lecture`.
  - Les vues ont été ajoutées à [`db/schema.sql`](../db/schema.sql). Les droits ont été vérifiés sur une base locale : lecture des vues, refus des tables, aucune écriture.
- **Contrôle des chiffres sur la branche temporaire**, par les vues : 4 542 projets, 6 582 participations, 549 projets de centres du site hors périmètre, 1 551,5 M€ d'aide reçue, 8 819 et 889 participations en revue. Les 177 projets qui ne tiennent qu'à un alias et les 110 qui ne tiennent qu'à l'UVSQ ou à l'Université d'Évry sont recalculés à l'identique.
- **Application** ([`app/`](../app/README.md)) :
  - [`filtres.ts`](../app/src/lib/filtres.ts) lit et écrit l'adresse. Une valeur inconnue est ignorée et signalée, jamais rapprochée. Sept tests (`npm test`), lancés par la CI.
  - [`db.ts`](../app/src/lib/db.ts) ouvre la connexion `pg` sans jamais afficher la chaîne. [`requetes.ts`](../app/src/lib/requetes.ts) contient les requêtes paramétrées, en cache une heure.
  - La page d'accueil devient le tableau de bord : chiffres clés, centres du site à part (D-27), années, financeurs avec l'aide reçue et sa couverture, dispositifs, thématiques des financeurs, nœuds et laboratoires, proportions de méthode, encart « Poser une question ». Chaque ligne applique un filtre. Si la base ne répond pas, l'ancien accueil sur les référentiels s'affiche.
  - Les pages `/projets` (liste paginée, recherche plein texte, export CSV) et `/projets/[id]` (fiche : organisations, rôle, aide, sources) sont ajoutées. La fiche ne montre que des organisations.
  - La grammaire des questions, [`config/questions.yaml`](../config/questions.yaml), est reprise dans [`referentiels.json`](../app/data/referentiels.json) par [`build_app_data.py`](../scripts/build_app_data.py). L'exemple DGSA « handicap, périmètre à 14 » est affiché « à venir » jusqu'à M3.7.
- Essai local sur un jeu fictif couvrant tous les cas (alias, université associée, centre du site, projet sans dispositif, hors périmètre) : chiffres attendus retrouvés, fiche hors périmètre en 404, rendu vérifié sur ordinateur et mobile, sans erreur dans la console.

## Décisions

Décisions du porteur du 15/12/2026, sur propositions chiffrées :
- **D-03** : projets distincts mis en avant, participations du périmètre à côté (4 542 contre 6 582 ; 1 319 projets comptent plusieurs participations).
- **D-04** : aide reçue par les participations du périmètre, avec son taux de couverture (1 551,5 M€, connue pour 84 % des participations). L'aide totale du projet (9 997,9 M€ pour les mêmes projets) n'est affichée que dans la fiche.
- **D-11** : nomenclatures des financeurs telles que publiées, « non classé » affiché comme tel ; l'alignement sur les 63 thématiques ENT viendra plus tard.
- **D-27** (nouvelle) : le « périmètre à 14 » est le grand établissement (4 542 projets). Les centres des organismes nationaux du site, sans laboratoire, sont montrés sur une ligne distincte, non additionnée (549 projets de plus). Les participations des organismes sans laboratoire hors du site restent exclues (D-21).
- **D-28** (nouvelle) : Open WebUI séparé, D-07 confirmée. L'encart de Vercel reste une phrase à compléter sans modèle.
- Mise en ligne : la page d'accueil bascule en tableau de bord dès que la base répond, sinon elle garde l'accueil sur les référentiels.

## Sources consultées

- data.anr.fr, tableaux de bord de l'appel à projets générique : https://data.anr.fr/pages/aapg/ (S60). La page est rendue par script, la structure des filtres n'a pas pu être relue.

## Points ouverts / suite

- **Sécurité, à la charge du porteur** :
  - le commentaire de la variable Vercel `DATABASE_URL_LECTURE` contenait la chaîne de connexion de `rpf_lecture`, mot de passe compris ;
  - le porteur vide ce commentaire et supprime le rôle `rpf_lecture` ;
  - il fixe le mot de passe de `rpf_app_lecture` et met la nouvelle chaîne dans la valeur de la variable.
- Contrôle des chiffres de la page publique contre la base, une fois la variable à jour.
- M3.5 (export PNG des graphiques), M3.7 (requête versionnée « handicap », exemple DGSA), calendrier des dates de M3.8, page dédiée par financeur si le besoin s'en fait sentir.
- La prochaine ingestion doit redonner les chiffres ci-dessus (rejeu de `rpf link`). Les vues suivent sans autre action.
