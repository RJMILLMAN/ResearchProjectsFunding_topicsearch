# 0075 · 2026-12-17 · Menu Périmètre : champ de recherche vidé après une suggestion

- **Jalon / tâches** : M3.2 (vue par périmètre), suite du [journal 0074](0074_2026-12-17_perimetres-par-tutelles.md)
- **Commit** : « Menu Périmètre : champ de recherche vidé après une suggestion » (Journal: 0075)

## Contexte

Contrôle en ligne après le déploiement du journal 0074 : quand une suggestion est choisie dans la recherche du menu Périmètre, l'élément est bien coché et l'arbre déplié jusqu'à lui, mais le champ garde le libellé choisi.

## Réalisé

- [`SelecteurPerimetre.tsx`](../app/src/components/SelecteurPerimetre.tsx) : le champ reçoit le libellé après l'appel de choix ; il est vidé au tour suivant. Vérifié en local (champ vide après le choix de LSCE).

## Décisions

Aucune.

## Sources consultées

Aucune.

## Points ouverts / suite

Aucun.
