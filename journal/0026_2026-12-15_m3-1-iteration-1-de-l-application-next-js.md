# 0026 · 2026-12-15 · M3.1 itération 1 de l'application Next.js

- **Jalon / tâches** : M3.1 (itération 1, la connexion à la base reste à faire), aperçu de M3.3 et de M3.6 (D-23) ([`todo-list.md`](../todo-list.md))
- **Commit** : « M3.1 : itération 1 de l'application Next.js », pied `Journal: 0026`

## Contexte

D-23 lance M3 en parallèle de M2, pour améliorer l'application par itérations. D-02 et D-09 ont levé les blocages de M3.1. Aucun projet n'est encore en base (M2.4). L'itération 1 s'appuie donc sur les référentiels publics du dépôt et sur la méthode.

## Réalisé

- Application Next.js 16 (App Router, TypeScript, sans dépendance payante) dans [`app/`](../app/README.md). Quatre pages statiques :
  - Accueil : objet, avertissement « version de démonstration », chiffres des référentiels, cas d'usage handicap, avancement, période ;
  - Dispositifs : un onglet par programme, une recherche et un filtre par niveau, avec effectifs et années ;
  - Méthode : périmètre, rattachement, tableau D-21 des organismes nationaux, compléments, période, limites. C'est la restitution demandée par le porteur avec D-21 ;
  - Sources : producteurs et licences, mention ODbL (D-20).
- [`scripts/build_app_data.py`](../scripts/build_app_data.py) produit [`app/data/referentiels.json`](../app/data/referentiels.json) à partir de fichiers publics.
  - Les tables S56 et S57 sont exclues.
  - Le test [`test_app_data.py`](../pipeline/tests/test_app_data.py) vérifie que le fichier est à jour et ne contient rien de privé. La suite compte 75 tests.
- Vercel :
  - dossier racine du projet `app`, préréglage Next.js ;
  - commandes d'installation, de build et de sortie remises en détection automatique ;
  - `vercel.json` et la page d'attente `app/placeholder/` sont retirés.
- La CI gagne un job `app` (Node 24, `npm ci`, `next build`), avec `actions/setup-node@v6`.
- Contrôle d'interface en local, en 1366 × 900 et 390 × 844 sur les quatre pages, après deux corrections :
  - corrections : marge haute, contraste de l'onglet actif, colonne des projets alignée à droite, libellés d'onglets raccourcis, colonne des libellés masquée pour l'ANR (qui n'en publie pas) ;
  - résultat : aucune erreur de console, aucun débordement horizontal.
- Correction d'un chiffre publié dans le [journal 0025](0025_2026-12-15_m2-1-connecteur-scanr-d-02-et-d-23-m3-en-parallele.md), dans [`docs/modele-donnees.md`](../docs/modele-donnees.md#staging-scanr-m21) :
  - erreur : j'avais compté comme projets avec seulement un organisme national des projets qui ont un laboratoire du périmètre identifié par son RNSR ;
  - chiffre juste : scanR retrouve un laboratoire pour 64 des 2 167 projets Horizon Europe dans ce cas, et non 204 sur 2 307.

## Décisions

- Aucune nouvelle. Mise en œuvre de D-02, D-09, D-20, D-21 et D-23.

## Sources consultées

- Notes de version de `actions/setup-node` : https://github.com/actions/setup-node/releases (outillage de CI, pas une source de données)

## Points ouverts / suite

- Connexion en lecture seule à la base, au moment de M2.4 :
  - le porteur crée un rôle SQL en lecture seule et la variable d'environnement Vercel. L'agent ne manipule pas de mot de passe ;
  - la procédure sera fournie à ce moment-là.
- La date de mise à jour est écrite en dur (`MISE_A_JOUR`). Elle viendra de `ingestion_run` quand la base sera branchée (M3.6).
- Les pages ne sont pas indexées par les moteurs de recherche (`robots: noindex`), en cohérence avec un partage ciblé (D-02).
