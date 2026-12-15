# 0027 · 2026-12-15 · Application : tableau de la page Méthode lisible

- **Jalon / tâches** : M3.1 (itération 1), M3.6 ([`todo-list.md`](../todo-list.md))
- **Commit** : « Application : tableau de la page Méthode lisible », pied `Journal: 0027`

## Contexte

Le contrôle en production de l'itération 1 ([journal 0026](0026_2026-12-15_m3-1-iteration-1-de-l-application-next-js.md)) a montré un défaut sur la page Méthode. Sur ordinateur, la dernière colonne du tableau D-21 sortait du cadre : les en-têtes numériques ne passaient pas à la ligne.

## Réalisé

- [`app/src/app/globals.css`](../app/src/app/globals.css) : les en-têtes des colonnes numériques passent désormais à la ligne.
- [`app/src/app/methode/page.tsx`](../app/src/app/methode/page.tsx) : en-tête de la deuxième colonne raccourci.
- Vérifié en local : le tableau tient dans la largeur à 1366 px. À 390 px, il défile dans son cadre, comme les autres tableaux.

## Décisions

- Aucune.

## Sources consultées

- Aucune.

## Points ouverts / suite

- Aucun.
