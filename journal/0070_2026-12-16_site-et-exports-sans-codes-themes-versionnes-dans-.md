# 0070 · 2026-12-16 · Site et exports sans codes, thèmes versionnés dans l'application (M3.7 2/2, en attente de la vue)

- **Jalon / tâches** : M3.7 (partie application) ; demandes du porteur du 16/12/2026 sur les codes et les exports (M7.2 déjà avancé)
- **Commit** : « Site et exports sans codes, thèmes versionnés dans l'application (M3.7 2/2, en attente de la vue) » (Journal: 0070)

## Contexte

Le porteur a fait trois demandes le 16/12/2026 :
- **Codes** : retirer tous les codes de décision (D-xx) et de source (Sxx) du site, de l'Excel et du PowerPoint, qu'il juge incompris des décideurs et encombrants. Base, Neon et GitHub ne sont pas concernés.
- **Excel** : supprimer les colonnes « Identifiant » et « Rôle dans l'outil » de l'onglet Sources.
- **PowerPoint**, couverture après une recherche par mots-clés :
  - « Périmètre » remplace « Sélection » ;
  - « sur la thématique » remplace « recherche » ;
  - « Grand Établissement » prend des majuscules.

La partie application de M3.7 attendait la migration 0009 en production, parce que chaque requête filtrée nommait la vue `app_requete_projet`. Pour livrer le reste sans attendre, l'application n'utilise plus cette vue tant qu'elle n'existe pas.

## Réalisé

- **Codes** retirés des textes visibles :
  - tableau de bord et ses bulles d'aide, fiche projet, dispositifs, méthode, assistant ;
  - méthode commune aux exports (`rapport.ts`), PowerPoint, Excel.
  - Les commentaires du code gardent leurs références.
- **Fiche projet** : les sources s'affichent par un nom court (ANR, ANR (France 2030), PCRI Horizon Europe, CORDIS, scanR…) au lieu de leur identifiant. C'est le cas dans la ligne de source du graphique, dans la colonne des participations et dans la provenance. Le nom court vient de `court`, ajouté au catalogue des sources par [`build_app_data.py`](../scripts/build_app_data.py).
- **Excel** : l'onglet Sources ne contient plus les colonnes « Identifiant » et « Rôle dans l'outil ».
- **PowerPoint**, couverture : « Périmètre : Grand Établissement, 2010-aujourd'hui, sur la thématique « batterie » » après une recherche par mots-clés ou un thème. Sans recherche, la couverture garde « Sélection : … ».
- **Garde-fou** : le test [`sans-codes.test.ts`](../app/src/lib/sans-codes.test.ts) échoue si un code apparaît hors commentaire dans le code de l'application. Il a été vérifié avec un code planté.
- **M3.7, partie application** :
  - filtre « Thème », avec un filtre de confiance ;
  - exemple « projets de recherche liés au handicap, 2022-2026 » ;
  - mention du thème dans les sources des graphiques, la liste, les exports et l'assistant.
  - **En attente de la vue** : le filtre et l'exemple ne s'affichent que si la vue `app_requete_projet` existe (`to_regclass`, mis en cache une heure). Sans elle, `?requete=` est ignoré avec l'avis habituel. Les requêtes sans thème n'ont alors plus de clause qui nomme la vue (`filtree` dans [`requetes.ts`](../app/src/lib/requetes.ts)).
  - **Conséquence** : le déploiement ne casse rien avant la migration 0009, et le filtre apparaît de lui-même une fois la vue créée.

## Vérification

- **Tests** :
  - pipeline : 139 tests sur la base de test, Ruff sans erreur sur les fichiers suivis ;
  - application : 12 tests, `tsc`, `next build`, vérificateur Mantine à 0 erreur et 0 avertissement.
- **Recherche de codes** dans le texte servi et dans les exports (`/`, recherche « batterie », thème handicap, `/projets`, `/dispositifs`, `/methode`, `/sources`, une fiche projet, PowerPoint et Excel avec et sans recherche) : aucun code. Seuls restent des identifiants internes dans les données de la page Sources, qui ne sont pas affichés et servent aux ancres.
- **Les deux cas de la vue**, sur la base reconstruite en local :
  - **vue renommée** : toutes les pages répondent 200, aucun filtre de thème, `?requete=handicap` ignoré avec un avis ;
  - **vue présente** : 43 projets pour le handicap au grand établissement, 2022-2026, comme au journal 0068.

## Décisions

- Aucune. La migration 0009 en production attend toujours l'accord du porteur (branche temporaire `br-cold-salad-bg7jedzi`). Elle doit être en place avant le passage planifié du lundi 21/12/2026, sinon l'étape `rpf requetes appliquer` de l'ingestion échoue.

## Sources consultées

- Aucune nouvelle source.

## Points ouverts / suite

- **Export CSV** : la liste des projets garde les identifiants de source, parce qu'elle sert de données brutes et ne fait pas partie des trois supports visés.
- **À relancer auprès du porteur** (inscrit au parking lot) : export PowerPoint avec ou sans détail financier ; ordre des vues calculées du tableau de bord.
- **Suivant** : réorganisation du tableau de bord et de l'assistant, et retouches d'interface (fiche projet, filtres des tableaux, chiffres clés, graphiques cliquables).
