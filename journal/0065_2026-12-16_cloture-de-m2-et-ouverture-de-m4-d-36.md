# 0065 · 2026-12-16 · Clôture de M2 et ouverture de M4 (D-36)

- **Jalon / tâches** : M2 (clôture), M4 (ouverture, M4.0 cochée) ; D-36 décidée, D-37 à D-40 proposées
- **Commit** : « Clôture de M2 et ouverture de M4 (D-36) » (Journal: 0065)

## Contexte

Après la vérification de la DoD de M2 ([journal 0064](0064_2026-12-16_dod-de-m2-commande-unique-de-reconstruction-rpf-re.md)), le porteur valide la clôture du jalon. Il demande d'ouvrir M4, avec trois points d'attention : vérifier la DoD, éviter les débordements de périmètre et contrôler l'absence de régression.

## DoD de M2, cochée

| Critère | Preuve |
|---|---|
| Une commande unique reconstruit la base depuis zéro | `rpf reconstruire` (M2.9, D-35). Base locale reconstruite le 16/12/2026, identique à la production ([journal 0064](0064_2026-12-16_dod-de-m2-commande-unique-de-reconstruction-rpf-re.md), [procédure](../docs/reconstruction.md)) |
| Le rapport de couverture indique, par source, les enregistrements bruts, les projets uniques et les participations rattachées | [rapport M2.7](../docs/rapport-couverture-lot1.md), section 1 ([journal 0044](0044_2026-12-15_m2-7-rapport-de-couverture-du-lot-1.md)), régénéré à l'identique par la reconstruction |
| Au moins 90 % des participations des labos pilotes sont rattachées, le reste est en file de revue | C2N, LSCE, I2BC et MICALIS entre 96,8 % et 99,0 % (M2.7) |
| Couverture du thème handicap, par bloc et par niveau de confiance (D-17) | 85 projets au périmètre, dont 31 en confiance haute (M2.7) |
| Financeurs privés connus sans source ouverte (D-16) | Liste du rapport M2.7 |

**Tests** : pipeline, 123 tests (dont les 4 de la reconstruction) et Ruff sans erreur ; application, 8 tests, `tsc` et `next build` ; CI verte sur le commit du journal 0064.

## Décisions

- **D-36** (décidée par le porteur le 16/12/2026) : M2 est clos et M4 ouvert, alors que M3 n'est pas clos. C'est une seconde exception à la règle 1, après D-23. M3 continue en parallèle : M3.7 et M3.8 restent sur son chemin critique, et rien n'en est retiré.
- **Proposées, à trancher par le porteur avant tout code de M4** (section 2 de [`todo-list.md`](../todo-list.md)) :
  - **D-37** : fréquence de l'exécution planifiée. Proposition : hebdomadaire, le lundi à 03:17 UTC, lot 1 complet. L'activer vaut accord permanent pour ces écritures en production.
  - **D-38** : alerte et seuils. Proposition :
    - une notification de GitHub en cas d'échec ;
    - un arrêt avant le chargement si une source perd plus de 5 % de ses enregistrements ou en gagne plus de 20 %, ou si la base dépasse 900 Mo.
  - **D-39** : conservation des fichiers bruts. Une version GitHub représente environ 490 Mo, soit environ 2 Go par mois en hebdomadaire. Proposition : tout garder jusqu'au stockage S3 de l'Université ; variante : les 8 dernières et une par trimestre.
  - **D-40** : thèmes des nouveaux projets. Proposition : pas dans l'exécution planifiée de M4, l'action `themes` reste lancée à la main.

## Réalisé

- [`todo-list.md`](../todo-list.md) :
  - jalon en cours : M4, avec M3 en parallèle ;
  - M2 marqué ✅, avec sa DoD cochée et ses preuves ;
  - D-36 à D-40 ajoutées ;
  - M4.0 cochée : les secrets créés par le porteur servent à chaque exécution depuis le run 49506753558, et la base compte 21 exécutions `ingestion_run` réussies ;
  - M4.1, M4.2 et M4.3 précisées (voir ci-dessous).
- [`handoff.md`](../handoff.md) : état des jalons, chemin critique de M4 puis de M3, décisions, garde-fous à construire, prompt de session.

## Constats faits à l'ouverture de M4

- **Une exécution planifiée n'a pas de paramètres** : `github.event.inputs` est vide. Le [workflow](../.github/workflows/ingest.yml) actuel ne lancerait donc aucune étape. M4.1 doit donner des valeurs par défaut à la planification et n'autoriser qu'une exécution à la fois.
- **M4.2 est en partie fait depuis M2.4** : le chargement est rejouable, chaque enregistrement a son empreinte et chaque exécution a sa ligne `ingestion_run`. Il reste à compter, par exécution, les enregistrements nouveaux, modifiés et retirés.
- **Contrôle de non-régression (M4.3)** : les requêtes de `reconstruction.bilan` (D-35) peuvent comparer chaque exécution à la précédente.
- **Durée de la DoD** : quatre semaines d'exécution autonome. M4 ne peut pas être clos avant mi-janvier 2027 environ, selon la date d'activation.

## Contrôle de non-régression du 16/12/2026

- **Production, en lecture seule** : 44 648 projets, 296 500 participations, 10 256 entrées en revue, 4 856 projets au grand établissement, 9 597 liens de thèmes, 707 Mo, 21 exécutions réussies. C'est l'état du handoff du matin : aucun changement en base.
- **Libellés français des thèmes** : toujours non écrits (0 en base), en attente de l'accord du porteur.
- **Dépôt** : tests du pipeline et de l'application verts ; aucune modification de code dans ce commit.

## Ce que M4 ne fera pas (anti-dérive)

- Activer la planification avant D-37, ou l'alerte avant D-38.
- Classer ou traduire les thèmes dans l'exécution planifiée (D-40), ou écrire les traductions sans l'accord du porteur.
- Lancer les lots 2 et 3 (M5), lever le filtre des projets européens (D-24), ajouter une source.
- Créer l'action `reconstruction` ou arrondir les aides PCRI : ces deux points restent au parking lot.
- Supprimer une version GitHub sans D-39.
- Utiliser un service d'alerte ou d'hébergement payant (règle 4).
- Faire des travaux de M3 sous l'étiquette M4.
- Écrire en production sans accord explicite.

## Sources consultées

- Aucune nouvelle source.

## Points ouverts / suite

- D-37 à D-40, à trancher par le porteur.
- Ensuite : M4.1, M4.3, puis M4.2.
- En attente, inchangés : écriture des traductions, validation de M7.2, conditions d'usage d'Aristote.
