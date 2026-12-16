# 0072 · 2026-12-16 · M3.7 en production, D-42 (PowerPoint sans montants, ordre des vues), filtres des tableaux, Programme Blanc

- **Jalon / tâches** : M3.7 (requêtes versionnées), D-42 (nouvelle, décidée par le porteur), retouches d'interface
- **Commit** : « M3.7 en production, D-42 (PowerPoint sans montants, ordre des vues), filtres des tableaux, Programme Blanc » (Journal: 0072)

## Contexte

Réponse du porteur du 16/12/2026 :
1. **Parking lot** : les deux idées sont validées (export PowerPoint avec ou sans détail financier ; ordre et choix des vues calculées du tableau de bord).
2. **Plafond de l'assistant** : ILaaS limite à 30 requêtes par jour, d'après le porteur ; le plafond de 30 est gardé.
3. **Filtres des tableaux** : ils s'appliquent aux deux listes, celle des partenaires d'une fiche projet et celle de la page Projets.
4. **M3.7** : accord pour la migration 0009 en production, puis pour l'action `requetes`.
5. **PowerPoint** : les textes tronqués à l'export sont à corriger (comités de l'ANR, thèmes les plus fréquents).
6. **Dispositifs** : « BLANC » et « Blanc » sont deux dispositifs ANR hors PIA ; vérifier s'il s'agit du même et les réunir.

## Réalisé

### Écritures en production (accord du porteur, points 4 et 6)

- **Migration 0009** appliquée sur `production` depuis la branche temporaire `br-cold-salad-bg7jedzi` (supprimée).
  - Vue `app_requete_projet` lisible par `rpf_lecture_vues`, table non lisible, comme prévu.
- **Action `requetes`** ([exécution 49911354809](https://github.com/RJMILLMAN/ResearchProjectsFunding_topicsearch/actions/runs/49911354809), réussie) :
  - 93 lignes pour le handicap, dont 32 en confiance haute ;
  - empreinte `89c64d39…`, égale à celle figée par `test_requetes.py`.
  - Le filtre « Thème » apparaît sur le site : la clé de cache des options passe à `options-v6`.
- **Programme Blanc** :
  - **Vérification** : `ANR:DGDS/BLANC` (2010 à 2012, 313 projets en base) et `ANR:DGDS/Blanc 2013` (58 projets) sont un seul programme. L'ANR publie les éditions 2012 et 2013 sous le même nom, [Programme Blanc 2012](https://anr.fr/fr/detail/call/programme-blanc-1/) et [Programme Blanc 2013](https://anr.fr/fr/detail/call/programme-blanc/). Il est devenu l'appel à projets générique en 2014.
  - **Réunion** : deux libellés sourcés ajoutés à [`libelles_dispositifs_sources.yaml`](../config/referentiels/libelles_dispositifs_sources.yaml), « Programme Blanc » et « Programme Blanc 2013 », qui forment la même famille sans l'année.
  - **Table régénérée** : [`libelles_dispositifs.csv`](../config/referentiels/libelles_dispositifs.csv), 179 libellés, par `rpf referentiel libelles`.
  - **En production** : mise à jour des deux libellés dans `funding_instrument`. L'empreinte de la table (588 dispositifs) vaut `b96961e9e564f620bb66cd34f8ce13f7`, celle attendue par `rpf referentiel dispositifs`.
  - **Effet** : une seule barre « Programme Blanc » sur le tableau de bord (234 projets au grand établissement).
  - **Les identifiants restent distincts** : les deux codes publiés sont gardés ; seul le libellé est commun.

### D-42 : PowerPoint sans montants, ordre des vues du tableau de bord

- **Tableau de bord**, ordre des graphiques :
  1. projets par année ;
  2. répartition par financeur ;
  3. montant des projets par année d'appel (nouveau, aide reçue par le périmètre) ;
  4. montant des projets par financeur (nouveau, anneau ou barres) ;
  5. projets par ensemble du périmètre ;
  6. laboratoires les plus présents ;
  7. dispositifs ;
  8. thématiques des financeurs ;
  9. thèmes des projets ;
  10. champs disciplinaires.
  - Les montants s'affichent en M€ dès le million ; le CSV garde les euros.
- **PowerPoint** :
  - l'interrupteur « Avec le détail financier (aide reçue) » de la boîte d'export ajoute `finances=non` à l'adresse ;
  - sans montants, le rapport retire l'aide reçue des chiffres clés (remplacée par les dispositifs), du tableau des financeurs et de la méthode ;
  - la diapositive des projets qui apportent le plus d'aide devient celle des projets les plus récents.
  - Vérifié : aucun « € » dans le fichier sans montants.

### Textes tronqués du PowerPoint

- Les libellés d'axe sont repliés sur deux lignes, en 9 points, au lieu d'être coupés à 48 caractères. Au-delà de deux lignes, PowerPoint et LibreOffice sautent une étiquette sur deux, d'où cette limite. Seul un libellé plus long encore est abrégé.
- Les titres de projets peuvent compter jusqu'à 170 caractères (deux lignes) dans le tableau des projets.
- Vérifié par rendu des diapositives (LibreOffice) : comités de l'ANR, actions européennes, dispositifs.

### Filtres des tableaux

- **Liste des projets** (tableau de bord et page Projets) : [`OutilsListe.tsx`](../app/src/components/OutilsListe.tsx) ajoute au-dessus du tableau les filtres Financeur, Année d'appel et Rôle du périmètre.
  - Ils sont écrits dans l'adresse, donc appliqués aussi aux chiffres, graphiques et exports.
  - Le bouton « Réinitialiser les filtres » revient à la sélection par défaut.
- **Partenaires d'une fiche projet** : [`TableauPartenaires.tsx`](../app/src/components/TableauPartenaires.tsx) ajoute les filtres Partenaires (du périmètre ou hors périmètre) et Rôle, le compteur « n sur N » et un bouton de réinitialisation.
- **Graphiques** :
  - le centre de l'anneau affiche le montant quand le graphique est en euros ;
  - le choix « n premiers » n'est plus vide quand le nombre par défaut manque dans la liste.

## Vérification

- **Pipeline** : 139 tests, Ruff sans erreur sur les fichiers suivis (une ligne longue de `build_app_data.py` corrigée).
- **Application** : 14 tests, `tsc`, `next build`, vérificateur Mantine à 0 erreur et 0 avertissement.
- **Codes** : aucun D-xx ni Sxx dans les pages et les exports.
- **Rendu** : captures des nouveaux graphiques, de la barre de filtres de la liste et du filtre des partenaires (1 sur 2) ; pas de défilement horizontal à 390 px.

## Décisions

- **D-42** (porteur, 16/12/2026) : les deux idées du parking lot sont promues, sans retrait en échange. La seconde ne fait que réordonner les vues et en ajouter deux qui lisent des données déjà en base.

## Sources consultées

- [Programme Blanc 2012](https://anr.fr/fr/detail/call/programme-blanc-1/) et [Programme Blanc 2013](https://anr.fr/fr/detail/call/programme-blanc/) (pages de l'ANR, source des deux libellés).

## Points ouverts / suite

- **À soumettre au porteur** :
  - l'ANR présente « Blanc international » (2010, I, II) comme la section internationale du Programme Blanc ;
  - côté européen, « Marie Skłodowska-Curie Actions (MSCA) » et « Marie-Sklodowska-Curie Actions » sont deux libellés du même programme.
  - Les réunir suivrait la même méthode, avec une source par libellé.
- **Proposé, en attente du porteur** : D-41, référentiel des unités pour le périmètre.
