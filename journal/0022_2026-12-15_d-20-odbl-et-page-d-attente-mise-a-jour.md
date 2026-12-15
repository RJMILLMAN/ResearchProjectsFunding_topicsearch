# 0022 · 2026-12-15 · D-20 ODbL et page d'attente mise à jour

- **Jalon / tâches** : D-20 décidée, D-10 précisée ; maintenance de la page d'attente Vercel (avant M3.1) ([`todo-list.md`](../todo-list.md))
- **Commit** : « D-20 : données dérivées sous ODbL ; page d'attente Vercel mise à jour », pied `Journal: 0022`

## Contexte

Le 15/12/2026, le porteur a retenu l'option (a) de D-20. Il a aussi demandé un contrôle de l'interface du déploiement Vercel avant de poursuivre M2.

## Réalisé

- D-20 est consignée dans [`todo-list.md`](../todo-list.md) et [`handoff.md`](../handoff.md). D-10 reste ouverte pour la licence du code seulement.
- Contrôle du déploiement de production, fait le 15/12/2026 :
  - méthode : captures en 1366 × 800 et 390 × 844, puis relevé des erreurs de console et des réponses HTTP en erreur ;
  - domaine `research-projects-funding-topicsear-omega.vercel.app` : public (200) ;
  - alias `…-rjmillman.vercel.app` : protégé par l'authentification Vercel (302). La visibilité de l'application relève de D-09 ;
  - aucune erreur de console ;
  - anomalies relevées :
    - un état périmé (« schéma créé (jalon M1.1), aucune donnée ingérée ») ;
    - pas d'icône d'onglet (`/favicon.ico` renvoie 404) ;
    - « Paris-Saclay » coupé au trait d'union sur mobile ;
    - deux-points rejetés en début de ligne ;
    - aucune date ni aucun lien vers le dépôt.
- Corrections dans [`app/placeholder/index.html`](../app/placeholder/index.html). Le contenu reste statique et la page ne gagne aucune fonction : l'application arrive en M3.1.
  - État à jour : M1 clos, M2 en cours, aucun projet publié.
  - Icône SVG intégrée à la page.
  - Groupes insécables pour les noms propres et espaces insécables devant les deux-points.
  - Date de mise à jour et lien vers le dépôt public.
  - Balises `main` et `footer`.

## Décisions

- **D-20 décidée** par le porteur le 15/12/2026, option (a) : les données dérivées sont publiées sous ODbL, avec mention de l'ANR et des autres producteurs. Les champs issus de S60 et S61 peuvent donc être chargés en base (M2.4).

## Sources consultées

- Aucune nouvelle source.

## Points ouverts / suite

- La page d'attente se met à jour à la main ; à revoir à chaque changement de jalon, jusqu'à M3.1.
- S61, le lexique des actions France 2030, reste au parking lot : la licence n'est plus un obstacle, il manque la décision de promotion.
- Prochaine tâche : M2.3 (connecteurs PCRI).
