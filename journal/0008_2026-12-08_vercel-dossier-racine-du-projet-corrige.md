# 0008 · 2026-12-08 · Vercel : dossier racine du projet corrigé

- **Jalon / tâches** : maintenance (suite de [0007](0007_2026-12-08_vercel-build-de-diagnostic-arborescence.md)) ; précision de M3.1 (voir [`../todo-list.md`](../todo-list.md))
- **Commit** : « Vercel : dossier racine du projet corrigé » (`Journal: 0008`)

## Contexte

Le build de diagnostic du commit `9503166` a montré que Vercel construisait dans `/vercel/path0/pipeline` : le dossier racine du projet Vercel était réglé sur `pipeline/`. Cela explique toute la série d'échecs depuis le premier déploiement : préréglage « Python » détecté à cause de `pipeline/pyproject.toml`, puis `app/placeholder` introuvable.

## Réalisé

- Réglages du projet Vercel `research-projects-funding-topicsearch` (connecteur Vercel) : dossier racine remis à la racine du dépôt, préréglage « Other ».
- [`../vercel.json`](../vercel.json) : affichage de diagnostic retiré ; la commande de build copie [`../app/placeholder/`](../app/placeholder/index.html) dans `public/`.
- [`../todo-list.md`](../todo-list.md), M3.1 : le dossier racine du projet Vercel fait partie des réglages à revoir au passage à l'application.

## Décisions

Aucune.

## Sources consultées

Documentation technique : <https://vercel.com/docs/project-configuration/vercel-json>

## Points ouverts / suite

- Vérifier l'état « Ready » du déploiement et l'affichage de la page derrière la protection Vercel.
