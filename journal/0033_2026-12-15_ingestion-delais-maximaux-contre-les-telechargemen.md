# 0033 · 2026-12-15 · Ingestion : délais maximaux contre les téléchargements bloqués

- **Jalon / tâches** : M2.4 (exploitation de l'ingestion) ([`todo-list.md`](../todo-list.md))
- **Commit** : « Ingestion : délais maximaux contre les téléchargements bloqués », pied `Journal: 0033`

## Contexte

La seconde ingestion `lot-1` (exécution 49531990857, lancée à 11:42) reste bloquée sur l'étape de téléchargement depuis plus de 50 minutes. La première exécution avait duré 6 minutes. Le délai de `httpx` (600 s) porte sur chaque opération de lecture, pas sur la durée totale : un serveur qui répond au compte-gouttes peut retenir l'étape indéfiniment. Les journaux d'une exécution en cours ne sont pas lisibles par l'API, la source en cause n'est donc pas encore identifiée.

## Réalisé

- [`ingest.yml`](../.github/workflows/ingest.yml) : délai de 60 minutes pour le job et de 30 minutes pour l'étape de téléchargement. Un blocage échoue désormais vite, sans rien écrire en base, puisque le chargement vient après.
- Correction du nom de fichier de l'entrée [0032](0032_2026-12-15_m2-6-en-production-et-normalisation-des-apostrophe.md) : son contenu avait été écrit sous un nom tronqué différent de celui de l'index.

## Décisions

- Aucune.

## Sources consultées

- Aucune.

## Points ouverts / suite

- Le porteur annule l'exécution bloquée et la relance. Si le blocage revient, lire le journal de l'étape pour identifier la source, puis ajouter au connecteur concerné une durée totale de téléchargement.
- La base reste cohérente : premier chargement, rattachement et file de revue sont à jour. Seuls les 124 DOI CORDIS attendent le rechargement.
