# Mise à jour régulière de la base (M4)

La base est actualisée chaque semaine, sans intervention : la même chaîne que l'action manuelle `ingestion` du [workflow](../.github/workflows/ingest.yml) tourne chaque **lundi à 03:17 UTC**. Décisions du porteur du 16/12/2026 : D-37 à D-40 ([journal 0066](../journal/0066_2026-12-16_m4-d-37-a-d-40-decidees.md)) ; mise en place : [journal 0067](../journal/0067_2026-12-16_m4-1-et-m4-3-execution-planifiee-et-controle-des-v.md).

## Ce que fait une exécution planifiée

1. Téléchargement et staging des 7 sources du lot 1, dans l'ordre de priorité (S09, S10, S28 à S31, S01).
2. Archives des fichiers bruts jointes à une version GitHub `brut-lot-1-<exécution>` (D-13). Toutes les versions sont gardées jusqu'au stockage S3 de l'Université (D-39).
3. **Contrôle des volumes avant chargement** (`rpf controle-volumes`, D-38) : pour chaque source, le nombre de projets que le chargement retiendrait est comparé à celui de la dernière exécution réussie. L'exécution **s'arrête sans rien charger** si :
   - une source perd plus de 5 % de ses projets ;
   - une source en gagne plus de 20 % ;
   - la base dépasse 900 Mo, sur la limite de 1 Go de l'offre gratuite.

   Le tableau du contrôle s'affiche dans le résumé de l'exécution, onglet Actions de GitHub. Les seuils sont dans [`config/mise_a_jour.yaml`](../config/mise_a_jour.yaml).
4. Chargement en base, doublons probables en revue, rattachement, vue de recherche.

Ce qu'elle ne fait pas : les thèmes OpenAlex des nouveaux projets (D-40), à relancer à la main avec l'action `themes` ; les traductions des thèmes. Les projets européens restent filtrés sur ceux qui comptent un participant en France (D-24).

Une seule exécution tourne à la fois : une exécution planifiée attend la fin d'une exécution lancée à la main, et inversement.

## Alerte

Une exécution qui échoue (contrôle des volumes, téléchargement, chargement) est signalée par la **notification de GitHub** (D-38). À vérifier une fois par le porteur : dans les réglages de son compte GitHub, rubrique *Notifications*, section *Actions*, l'envoi pour les exécutions en échec doit être actif. Pour une exécution planifiée, GitHub prévient le dernier compte qui a modifié le calendrier du workflow.

## Que faire après une alerte

- **Contrôle des volumes** : lire le tableau du résumé de l'exécution.
  - Une variation expliquée par le producteur (nouvel appel publié, jeu de données refait) se charge à la main : action `ingestion` lancée depuis l'onglet Actions.
  - Une variation inexpliquée (fichier tronqué, format changé) se signale au producteur ; la base garde l'état de la semaine précédente.
- **Base au-delà de 900 Mo** : voir [`docs/chargement-complet.md`](chargement-complet.md) (offre Neon payante) et D-24.
- **Échec technique** (domaine injoignable, délai dépassé) : l'exécution suivante reprend normalement ; rien n'est chargé à moitié, car chaque source est chargée en une transaction.

## Points d'attention

- **Inactivité du dépôt** : GitHub suspend les exécutions planifiées d'un dépôt public après 60 jours sans activité, avec un courriel d'avertissement. Un commit, ou un clic sur *Enable workflow*, les réactive.
- **Calendrier** : il est écrit à deux endroits, le workflow et `config/mise_a_jour.yaml` ; un test vérifie qu'ils restent identiques.
- **DoD de M4** : quatre semaines d'exécutions planifiées autonomes, chacune avec ses lignes `ingestion_run`. Première exécution planifiée : lundi 21/12/2026 à 03:17 UTC.
