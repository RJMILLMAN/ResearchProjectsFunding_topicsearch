# 0006 · 2026-12-08 · Vercel : sortie de build copiée dans public/

- **Jalon / tâches** : maintenance (suite de [0005](0005_2026-12-08_vercel-page-d-attente-statique-a-la-place-de-la-su.md))
- **Commit** : « Vercel : sortie de build copiée dans public/ » (`Journal: 0006`)

## Contexte

Le déploiement du commit `2c21180` a passé l'étape qui échouait auparavant (préréglage « Other » appliqué, installation sautée, commande de build exécutée), puis a échoué sur `STATIC_BUILD_NO_OUT_DIR` : le dossier de sortie imbriqué `app/placeholder` n'a pas été trouvé (le message cite « placeholder »).

## Réalisé

- [`../vercel.json`](../vercel.json) : la commande de build copie [`../app/placeholder/`](../app/placeholder/index.html) dans un dossier `public/` à la racine, déclaré comme sortie (dossier par défaut de Vercel). Commande testée localement.
- [`../.gitignore`](../.gitignore) : `/public/` ignoré (sortie générée au build, jamais versionnée).

## Décisions

Aucune.

## Sources consultées

Documentation technique : <https://vercel.com/docs/project-configuration/vercel-json>

## Points ouverts / suite

- Vérifier l'état « Ready » du déploiement et l'affichage de la page.
