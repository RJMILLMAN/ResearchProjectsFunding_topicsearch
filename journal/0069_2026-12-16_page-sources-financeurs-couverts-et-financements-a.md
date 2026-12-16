# 0069 · 2026-12-16 · Page Sources : financeurs couverts et financements absents, sans codes

- **Jalon / tâches** : demande du porteur du 16/12/2026, rattachée à M3.6 (sources visibles sur le site), sans ouvrir de jalon
- **Commit** : « Page Sources : financeurs couverts et financements absents, sans codes » (Journal: 0069)

## Contexte

Le porteur demande deux choses pour le site :
- **Financeurs absents** : lister les financeurs et financements de projets de recherche absents de l'outil, et l'indiquer clairement sur la page Sources ;
- **Codes** : retirer des textes du site, de l'Excel et du PowerPoint tous les codes de décision (D-xx) et de source (Sxx), incompris des décideurs et perçus comme du bruit.

Ce commit traite la page Sources. Les autres pages et les exports suivent.

## Réalisé

- [`config/financeurs.yaml`](../config/financeurs.yaml) :
  - chaque financeur reçoit `presence_outil` (complet, partiel ou absent) et `note_outil`, une précision en langage courant ;
  - une liste `financements_absents` recense ce qui ne correspond à aucun financeur du catalogue : 7e programme-cadre européen, financeurs étrangers, contrats avec des entreprises, crédit d'impôt recherche.
  - Les champs des financeurs chargés en base ne changent pas, et leur empreinte non plus.
- [`build_app_data.py`](../scripts/build_app_data.py) :
  - bloc `couverture` dans `app/data/referentiels.json` ;
  - rôles des sources en langage courant ;
  - fonction `sans_codes`, qui retire « (complément de Sxx) » et « voir D-xx » des noms et des licences, et qui échoue s'il reste un code dans un texte destiné au site.
- [Page Sources](../app/src/app/sources/page.tsx) :
  - les identifiants de source ne sont plus affichés ;
  - nouvelle section « Financeurs couverts et financements absents ». Elle s'ouvre sur une phrase qui dit clairement que les chiffres du site sont des minimums : sur 26 financeurs, 2 sont couverts entièrement, 3 en partie et 21 sont absents ;
  - un tableau Mantine (pastille « Complet », « Partiel » ou « Absent » et précision par financeur), qui défile horizontalement sur téléphone ;
  - la liste des autres financements absents.
- [`test_app_data.py`](../pipeline/tests/test_app_data.py) : aucun code dans les textes de la page, nettoyage vérifié, couverture complète.

## Vérification

- **Tests** : 139 tests du pipeline et Ruff ; application, 8 tests, `tsc` et `next build` compilés sur l'état exact du commit, dans un dossier git séparé.
- **Vérificateur Mantine** : 0 erreur, 0 avertissement.
- **Rendu**, captures à 1400 et 390 px :
  - aucun code visible dans le texte de la page ;
  - largeur de page égale à la fenêtre aux deux tailles ;
  - pastilles lisibles en entier.
- **Corrigé pendant la vérification** : pastilles tronquées, tableau tassé sur téléphone, sous-composants de `Table` refusés dans un composant serveur.

## Décisions

- Aucune. Le classement complet, partiel ou absent reflète l'état de la base au 16/12/2026 : Région Île-de-France, INCa et Anses n'y sont que par scanR.

## Sources consultées

- Aucune nouvelle source : le catalogue des sources et celui des financeurs suffisent.

## Points ouverts / suite

- La comparaison avec le projet de référence indiqué par le porteur, pour repérer d'autres données manquantes, attend son emplacement.
- Codes D-xx et Sxx encore présents sur les autres pages, dans l'assistant, l'Excel et le PowerPoint : tâche d'interface suivante.
