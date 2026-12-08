# 0004 · 2026-12-08 · Vercel : déploiements automatiques suspendus jusqu'à M3

- **Jalon / tâches** : maintenance ; précision ajoutée à M3.1 (voir [`../todo-list.md`](../todo-list.md))
- **Commit** : « Vercel : déploiements automatiques suspendus jusqu'à M3 » (`Journal: 0004`)

## Contexte

Le porteur a lié le dépôt à un projet Vercel (`research-projects-funding-topicsearch`). Chaque push lançait un build qui échouait : « No python entrypoint found ». Diagnostic par le connecteur Vercel : les 4 déploiements existants sont en erreur, y compris celui du premier commit (`d9eaf42`), donc sans lien avec les commits 0002 et 0003. Le projet a été créé avec le préréglage « Python », détecté à cause du pipeline Python, alors que l'application Next.js n'existe pas encore ([`../app/`](../app/README.md) est initialisé en M3.1).

## Réalisé

- [`../vercel.json`](../vercel.json) : `git.deploymentEnabled: false`, qui suspend les déploiements automatiques pour toutes les branches.
- [`../todo-list.md`](../todo-list.md), tâche M3.1 : régler le répertoire racine du projet Vercel sur `app/`, le préréglage sur Next.js, puis retirer cette suspension.
- [`../app/README.md`](../app/README.md) : mention de la suspension.

## Décisions

Aucune décision `D-xx` tranchée. D-02 (plan Vercel Hobby et usage institutionnel) reste ouverte, même si le projet Vercel existe. La protection Vercel (authentification sur tous les déploiements sauf domaines personnalisés) est déjà active, ce qui va dans le sens de la proposition par défaut de D-09.

## Sources consultées

Documentation technique (outil, pas une source de données) :

- Vercel, configuration Git (`git.deploymentEnabled`) : <https://vercel.com/docs/project-configuration/git-configuration>

## Points ouverts / suite

- Vérifier que le push de ce commit ne crée pas de nouveau déploiement.
- Les déploiements en erreur restent visibles dans le tableau de bord Vercel ; ils peuvent être supprimés par le porteur s'il le souhaite.
