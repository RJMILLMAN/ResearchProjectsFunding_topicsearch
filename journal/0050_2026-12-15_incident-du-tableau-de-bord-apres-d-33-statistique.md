# 0050 · 2026-12-15 · Incident du tableau de bord après D-33 : statistiques du planificateur

- **Jalon / tâches** : M3 (mise en ligne), D-33 (mise en œuvre)
- **Commit** : « Incident du tableau de bord après D-33 : statistiques du planificateur » (Journal: 0050)

## Contexte

Le contrôle de la mise en ligne du [journal 0049](0049_2026-12-15_d-33-methode-la-plus-forte-du-groupe-fusionne-rapp.md) a trouvé la page d'accueil publique sur sa page de repli (« La base ne répond pas pour le moment »). Les journaux de Vercel donnaient le code PostgreSQL 57014 : une requête dépassait le délai de 15 secondes du rôle `rpf_app_lecture`. La liste et les fiches restaient disponibles.

L'incident a pu commencer dès la migration 0004 : la page d'accueil n'avait pas été vérifiée entre les journaux 0046 et 0049.

## Diagnostic

- Requête en cause : les laboratoires de la vue d'ensemble (`app_participation_perimetre` jointe à `app_noeud`, restreinte aux projets de la sélection).
- Le plan croisait 1,3 million de lignes et triait 110 Mo sur disque.
- Cause : la colonne `participation.merged_into` (migration 0004), remplie par `rpf link`, n'avait pas de statistiques. Le planificateur estimait à une ligne le filtre `merged_into is null`, puis toutes les jointures en cascade.
- Une réécriture de la vue (sans `distinct`, agrégat des participations fusionnées au lieu d'une sous-requête corrélée), essayée sur deux branches temporaires, ne suffisait pas sans statistiques ; ces branches ont été abandonnées sans rien appliquer.
- Après `analyze participation` sur une branche temporaire : 0,6 à 1 seconde par requête.

## Réalisé

- `analyze participation` sur `production` : recalcul des statistiques du planificateur, sans changement de données ni de schéma. Requêtes de la page d'accueil en 122 à 167 ms ; page publique rétablie : 4 856 projets, 6 201 participations, 1 289,9 M€ d'aide reçue, 171 projets par alias seul.
- Prévention : `rpf link` lance `analyze participation` à la fin du calcul des fusions ([`fusion.py`](../pipeline/src/rpf/link/fusion.py)). 107 tests passent.

## Décisions

Aucune.

## Sources consultées

- Journaux d'exécution Vercel (production) et plans d'exécution sur `production` et sur les branches temporaires.

## Points ouverts / suite

- Ajouter au contrôle de mise en ligne la page d'accueil publique, après chaque migration ou chaque rattachement (et pas seulement la liste et les fiches).
