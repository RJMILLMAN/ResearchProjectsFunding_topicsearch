# Chargement complet des projets européens (après D-24)

D-24 (décidée le 15/12/2026 pour ce premier projet) : la base ne garde que les projets européens qui comptent au moins un participant établi en France (14 320 projets Horizon 2020 et Horizon Europe sur 60 842). La base complète sera chargée dans un second temps, avec une offre Neon payante ([journal 0029](../journal/0029_2026-12-15_d-24-validee-et-procedure-de-chargement-complet.md)).

## Ce que change le chargement complet

| | Filtre D-24 (actuel) | Base complète |
|---|---|---|
| Projets (lot 1) | 44 648 | 91 170 |
| Participations | 296 501 | 449 255 |
| Taille estimée | 337 Mo | 805 Mo |

Mesures sur une base PostgreSQL locale avec les fichiers du 15/12/2026 ([journal 0028](../journal/0028_2026-12-15_m2-4-chargement-en-base-et-archives-brutes-m2-8.md)). La limite de l'offre gratuite de Neon est de 1 Go par branche : la base complète la frôle dès le lot 1, sans marge pour les lots 2 et 3.

## Procédure

1. **Offre Neon** : passer le projet `fr-research-funding-db` sur une offre payante (décision et budget du porteur, règle 4 de la section 0 de [`todo-list.md`](../todo-list.md)) ; vérifier la nouvelle limite de taille dans la description du projet (`branch_logical_size_limit`).
2. **Contrôle préalable** : lancer l'action `controle-connexion` du workflow [Ingestion](../.github/workflows/ingest.yml).
3. **Chargement** : onglet Actions, workflow « Ingestion », « Run workflow » avec `action` = `ingestion`, `projets_ue` = `tous` et `source` = `lot-1` (ou seulement `S28`, `S29`, `S30`, `S31`, puis `S01` : les projets ANR ne changent pas). Le chargement ajoute les projets manquants et réutilise les autres : aucune suppression préalable n'est nécessaire.
4. **Vérifications** (à demander à l'agent, par le connecteur Neon) : nombre de projets par financeur et par source retenue, taille de la base (`pg_database_size`), dernière ligne de `ingestion_run` pour chaque source (`notes`, compte `projets_ue_sans_participant_en_france` à zéro).
5. **Journal** : une entrée qui consigne la levée du filtre, les comptes et la taille.

En ligne de commande, l'équivalent est `rpf load --source S28 --tous-les-projets-ue` (après `rpf ingest --source S28`).

## Revenir au filtre

Recharger avec `projets_ue` = `france` ne retire pas les projets déjà chargés (le chargement n'efface que les participations qu'aucune source ne porte plus). Pour revenir au filtre, supprimer en base les projets européens sans participant en France, après sauvegarde de la branche : opération à décider et à journaliser.
