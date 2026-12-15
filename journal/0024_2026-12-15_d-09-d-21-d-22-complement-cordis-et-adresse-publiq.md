# 0024 · 2026-12-15 · D-09, D-21, D-22 : complément CORDIS et adresse publique

- **Jalon / tâches** : M2.3 (complément CORDIS) ; M3.6, M7.2 et M8.3 précisées par D-21 ; page d'attente ([`todo-list.md`](../todo-list.md))
- **Commit** : « D-09, D-21, D-22 : complément CORDIS, adresse publique projets-recherche-finances.vercel.app », pied `Journal: 0024`

## Contexte

Le porteur a pris trois décisions le 15/12/2026 :
- D-21 validée, avec une note : le tableau de bord et le PPT final doivent restituer clairement les proportions et les choix de méthode ;
- D-22 validée ;
- D-09 tranchée : la page est publique, parce qu'elle est partagée avec la DGSA. Son adresse doit être descriptive et ne pas contenir le nom du porteur.

## Réalisé

- [`pipeline/src/rpf/connectors/cordis.py`](../pipeline/src/rpf/connectors/cordis.py) télécharge les archives CORDIS nécessaires (Horizon Europe, Horizon 2020) et lit `project.csv`.
  - Il complète les enregistrements PCRI par le numéro de projet : titre, dates de début et de fin, coût total et DOI. Une valeur déjà fournie par la PCRI n'est jamais remplacée.
  - `rpf ingest --source S28|S29|S30|S31` applique ce complément. Deux options : `--complement` pour relire un dossier, `--sans-complement` pour s'en passer.
- Mesures sur les archives du 27/11/2026 :

  | Jeu | Titres ajoutés | Dates ajoutées |
  |---|---|---|
  | Horizon 2020 | 35 387 projets sur 35 462 | 35 375 projets |
  | ERC | 14 034 | 14 034 |
  | MSCA | 20 648 | 20 636 |
  | Horizon Europe | (la PCRI les donne déjà) | 23 211 projets sur 25 380 |

  Les 2 169 projets Horizon Europe absents de CORDIS sont surtout des éditions 2023-2026.
- Le test `test_cordis_complement_fills_title_dates_without_overwriting` porte la suite à 71 tests.
- D-21 est inscrite dans les tâches :
  - M3.6 : choix de méthode et proportions sur chaque vue ;
  - M7.2 et M8.3 : une diapositive de méthode dans les exports PPT.
- D-09 :
  - domaine `projets-recherche-finances.vercel.app` ajouté au projet Vercel ; il est vérifié et public (réponse 200) ;
  - l'ancienne adresse publique reste active ;
  - le pied de la page d'attente ne renvoie plus au dépôt, dont l'adresse contient l'identifiant GitHub du porteur. Il cite désormais les producteurs de données ;
  - la page mentionne le premier cas d'usage (handicap) et les dispositifs Horizon 2020.
- Catalogue : S27 décrit son usage en complément ; [`docs/modele-donnees.md`](../docs/modele-donnees.md#staging-pcri-m23) et [`handoff.md`](../handoff.md) sont à jour.

## Décisions

- **D-09 décidée** : application publique, à l'adresse https://projets-recherche-finances.vercel.app.
- **D-21 décidée** : aucun rattachement automatique des organismes nationaux sans laboratoire. Ces participations vont en `review_queue` avec un motif et sont comptées à part. Les proportions sont restituées dans le tableau de bord et le PPT.
- **D-22 décidée** : complément CORDIS (S27) pour les projets PCRI.

## Sources consultées

- CORDIS : https://cordis.europa.eu/data/cordis-HORIZONprojects-csv.zip et https://cordis.europa.eu/data/cordis-h2020projects-csv.zip (S27, CC BY 4.0)

## Points ouverts / suite

- Deux adresses ne relèvent pas du domaine public :
  - l'alias automatique `…-rjmillman.vercel.app` et les adresses de déploiement portent l'identifiant de l'équipe Vercel ;
  - elles restent protégées par l'authentification Vercel et ne sont pas à partager.
  - Les changer demanderait de renommer l'équipe Vercel, ce que seul le porteur peut faire.
- D-02 (plan Vercel et usage institutionnel) devient plus pressante maintenant que la page est publique et partagée.
- Prochaine tâche dans l'ordre : M2.1 (scanR).
