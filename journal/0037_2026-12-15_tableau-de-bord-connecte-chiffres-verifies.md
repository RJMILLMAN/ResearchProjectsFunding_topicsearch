# 0037 · 2026-12-15 · Tableau de bord connecté, chiffres vérifiés

- **Jalon / tâches** : M3.1 (faite) ([`todo-list.md`](../todo-list.md))
- **Commit** : « Tableau de bord connecté, chiffres vérifiés ; proportions à une décimale sous 10 % », pied `Journal: 0037`

## Contexte

Le porteur a terminé la mise en place de la connexion.
- Le rôle `rpf_lecture`, créé par la console et hérité de `neon_superuser`, est supprimé.
- `DATABASE_URL_LECTURE` porte la chaîne de `rpf_app_lecture` dans les trois environnements, commentaires vidés.
- Un mot de passe erroné (code `28P01`) a d'abord été corrigé.

La variable a été modifiée après le dernier déploiement. Celui-ci a donc été relancé (déploiement `dpl_D656M3GVMyGuc96Gk9NR4UUqq5iw`, région `fra1`).

## Réalisé

- Page publique https://projets-recherche-finances.vercel.app lue après le redéploiement. Les chiffres sont identiques à ceux de [`docs/perimetres.md`](../docs/perimetres.md#chiffres-à-restituer-tableau-de-bord-page-méthode-diapositive-de-méthode-du-ppt) :
  - 4 542 projets et 6 582 participations ;
  - 1 551,5 M€ d'aide reçue, connue pour 84 % des participations ;
  - 549 projets des centres du site, comptés à part (D-27) ;
  - 177 projets qui ne tiennent qu'à un alias et 110 qui ne tiennent qu'à l'UVSQ ou à l'Université d'Évry ;
  - 889 et 8 819 participations en revue.
  - Contrôles internes : la somme des projets par année redonne 4 542, celle des participations par financeur 6 582.
- Vue filtrée (CentraleSupélec, ANR, coordinateur, 2018 à 2023) contrôlée par une requête directe sur les tables, sans passer par les vues : 40 projets, 42 participations, 10,1 M€ des deux côtés. L'export CSV de la même vue compte 40 lignes.
- [`page.ts`](../app/src/lib/page.ts) : les proportions inférieures à 10 % sont affichées avec une décimale (177 projets : « 3,9 % », comme dans la documentation, au lieu de « 4 % »).

## Décisions

- Aucune.

## Sources consultées

- Aucune.

## Points ouverts / suite

- M3.5 (export PNG), M3.7 (requête « handicap » versionnée, exemple DGSA « périmètre à 14 »), M3.8 (réglette, calendrier).
- La prochaine ingestion doit redonner les mêmes chiffres. Le cache de l'application est d'une heure.
