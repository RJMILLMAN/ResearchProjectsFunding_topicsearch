# 0005 · 2026-12-08 · Vercel : page d'attente statique à la place de la suspension

- **Jalon / tâches** : maintenance ; précision de M3.1 révisée (voir [`../todo-list.md`](../todo-list.md))
- **Commit** : « Vercel : page d'attente statique à la place de la suspension » (`Journal: 0005`)

## Contexte

La suspension des déploiements ([journal 0004](0004_2026-12-08_vercel-deploiements-automatiques-suspendus-jusqu-a.md)) arrêtait bien les builds en échec à chaque push, mais ne donnait aucun déploiement fonctionnel. Le porteur a relancé le déploiement depuis le tableau de bord Vercel : il s'agissait d'un « Redeploy » de l'ancien commit `3630190`, sans `vercel.json`, qui a de nouveau échoué (`PYTHON_ENTRYPOINT_NOT_FOUND`, diagnostic par le connecteur Vercel). Demande du porteur : obtenir un déploiement effectivement réussi et le vérifier.

## Réalisé

- [`../vercel.json`](../vercel.json) : déploiements depuis GitHub réactivés ; préréglage « Other » (`framework: null`) à la place du préréglage « Python » détecté par erreur ; aucune installation ; commande de build neutre ; sortie [`../app/placeholder/`](../app/placeholder/index.html).
- [`../app/placeholder/index.html`](../app/placeholder/index.html) : page d'attente statique (statut du projet, aucune donnée, `noindex`).
- [`../todo-list.md`](../todo-list.md) (M3.1) et [`../app/README.md`](../app/README.md) : remplacement de la page d'attente par l'application au jalon M3.

## Décisions

Aucune décision `D-xx` tranchée. D-02 (plan Vercel) et D-09 (visibilité) restent ouvertes ; la protection Vercel active sur les déploiements est conservée.

## Sources consultées

Documentation technique (outil, pas une source de données) :

- Vercel, configuration `vercel.json` (`framework`, `installCommand`, `buildCommand`, `outputDirectory`) : <https://vercel.com/docs/project-configuration/vercel-json>

## Points ouverts / suite

- Le bouton « Redeploy » d'un ancien déploiement reconstruit l'ancien commit : il échouera toujours pour les commits antérieurs à celui-ci. Redéployer à partir du dernier commit de `main`.
