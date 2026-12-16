# 0067 · 2026-12-16 · M4.1 et M4.3 : exécution planifiée et contrôle des volumes

- **Jalon / tâches** : M4.1 (mise en place, à vérifier lundi), M4.3 (faite) ; D-37, D-38, D-39, D-40 appliquées
- **Commit** : « M4.1 et M4.3 : exécution planifiée et contrôle des volumes » (Journal: 0067)

## Contexte

Les décisions D-37 à D-40 ont été prises le 16/12/2026 ([journal 0066](0066_2026-12-16_m4-d-37-a-d-40-decidees.md)). Le porteur demande M4.1 et M4.3 ensemble, de sorte que le calendrier ne soit actif qu'avec le contrôle des volumes en place.

## Réalisé

- [`controle.py`](../pipeline/src/rpf/controle.py) et commande `rpf controle-volumes` (D-38) :
  - pour chaque source, le nombre de projets que le chargement retiendrait (même filtre que `rpf load`, D-24) est comparé à `n_fetched` de la dernière exécution réussie ;
  - au-delà d'une baisse de 5 %, d'une hausse de 20 % ou d'une base de 900 Mo, le code de sortie vaut 1 ;
  - le tableau est ajouté au résumé de l'exécution GitHub ;
  - une source sans exécution précédente passe.
- [`config/mise_a_jour.yaml`](../config/mise_a_jour.yaml) : calendrier et seuils.
- [Workflow d'ingestion](../.github/workflows/ingest.yml) :
  - calendrier actif, le lundi à 03:17 UTC (D-37) ;
  - valeurs par défaut d'une exécution planifiée, qui n'a pas de paramètres : `ACTION=ingestion`, `SOURCE=lot-1`, `PROJETS_UE=france`. Les 15 conditions des étapes lisent désormais `env.ACTION` ;
  - `concurrency` : une seule exécution à la fois ;
  - étape du contrôle des volumes entre les archives (gardées, D-39) et le chargement ;
  - pas d'étape de thèmes (D-40).
- [`test_controle.py`](../pipeline/tests/test_controle.py), 11 tests : seuils, valeurs limites (−5 % et +20 % passent, −5,1 % et +20,1 % arrêtent), source vidée, base trop grosse, calendrier identique entre le workflow et la configuration.
- Documentation :
  - [`docs/mise-a-jour.md`](../docs/mise-a-jour.md) : déroulé, alerte, conduite à tenir, inactivité du dépôt ;
  - [`todo-list.md`](../todo-list.md), [`handoff.md`](../handoff.md), [`CLAUDE.md`](../CLAUDE.md).

## Vérification

- **Contrôle des volumes, sur la base locale reconstruite** (journal 0064) avec le staging de `brut-lot-1-49564767665` : les 7 sources sont conformes (variation nulle), la base fait 416 Mo, le chargement est autorisé, code de sortie 0.
- **Tests** : 134 tests du pipeline et Ruff sans erreur.
- **Workflow** : YAML valide. Après le push, une exécution manuelle `controle-connexion`, sans écriture, vérifie que le workflow modifié démarre et que l'action choisie à la main est respectée.
- **Non vérifié avant lundi** : la première exécution planifiée (21/12/2026, 03:17 UTC). M4.1 sera cochée après elle.

## Décisions

- Aucune nouvelle. Application de D-37 à D-40. L'activation du calendrier vaut accord permanent pour les écritures hebdomadaires en production (D-37).

## Sources consultées

- Aucune nouvelle source.

## Points ouverts / suite

- Le porteur doit vérifier que la notification de GitHub pour les exécutions en échec est active sur son compte.
- M4.2 : comptes des enregistrements nouveaux, modifiés et retirés par exécution.
- DoD de M4 : quatre semaines d'exécutions autonomes, à partir du 21/12/2026.
