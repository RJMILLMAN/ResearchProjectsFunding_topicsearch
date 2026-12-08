# 0007 · 2026-12-08 · Vercel : build de diagnostic (arborescence)

- **Jalon / tâches** : maintenance (suite de [0006](0006_2026-12-08_vercel-sortie-de-build-copiee-dans-public.md))
- **Commit** : « Vercel : build de diagnostic (arborescence) » (`Journal: 0007`)

## Contexte

Le déploiement du commit `f8bc6db` échoue sur `cp: cannot stat 'app/placeholder/.'` alors que le dossier est bien présent sur GitHub (`main`). L'arborescence vue par le build Vercel diffère donc de celle du dépôt.

## Réalisé

- [`../vercel.json`](../vercel.json) : la commande de build affiche le dossier de travail et l'arborescence avant la copie, pour localiser l'écart.

## Décisions

Aucune.

## Sources consultées

Aucune nouvelle.

## Points ouverts / suite

- Lire le journal de build, corriger, puis retirer l'affichage de diagnostic.
