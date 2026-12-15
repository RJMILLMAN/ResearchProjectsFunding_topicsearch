# 0036 · 2026-12-15 · Tableau de bord : pages toujours dynamiques, région Francfort

- **Jalon / tâches** : M3.1 ([`todo-list.md`](../todo-list.md))
- **Commit** : « Tableau de bord : pages toujours dynamiques, région Francfort », pied `Journal: 0036`

## Contexte

Premier déploiement du tableau de bord (commit `ebab0cc`, [journal 0035](0035_2026-12-15_m3-tableau-de-bord-dgsa-barre-de-filtres-vues-app-.md)). Le journal de construction de Vercel montre deux problèmes.
- La connexion échoue au moment de la construction avec le code `ENOTFOUND` : l'hôte de la valeur de production de `DATABASE_URL_LECTURE` est introuvable. La variable n'était pas encore à jour, elle est corrigée par le porteur.
- Comme la base ne répondait pas, la page n'avait pas lu les paramètres de l'adresse. Next a donc pré-rendu `/` et `/projets` comme pages statiques, revalidées toutes les heures. Résultat : l'accueil de repli était servi depuis le cache pour toutes les adresses, filtres ignorés.

## Réalisé

- [`page.ts`](../app/src/lib/page.ts) lit l'adresse avant d'interroger la base. `/` et `/projets` sont déclarées `force-dynamic`. Les résultats de la base restent en cache une heure (`unstable_cache`).
- [`app/vercel.json`](../app/vercel.json) place les fonctions à Francfort (`fra1`), au plus près de la base Neon. La construction précédente tournait à Washington (`iad1`).
- Vérifié en local : construction avec un hôte injoignable, toutes les pages du parcours en rendu dynamique et aucune requête au moment de la construction ; construction avec la base locale, chiffres inchangés ; 7 tests de l'application.

## Décisions

- Aucune.

## Sources consultées

- Aucune.

## Points ouverts / suite

- Le porteur met la chaîne du rôle `rpf_app_lecture` dans la **valeur** de `DATABASE_URL_LECTURE` (production et développement), vide les commentaires et supprime le rôle `rpf_lecture`.
- Ensuite, contrôler les chiffres de la page publique contre la base.
