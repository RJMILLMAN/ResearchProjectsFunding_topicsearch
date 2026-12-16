# 0073 · 2026-12-16 · D-41 périmètre iso en production, facultés, MSCA

- **Jalon / tâches** : M1.6 (réalignement du périmètre), M3.2 (vue par périmètre), M3.7 (DoD vérifiée), D-41 (décidée)
- **Commit** : « D-41 périmètre iso en production, facultés, MSCA » (Journal: 0073)

## Contexte

Décisions du porteur du 16/12/2026 :
1. **Doublons de dispositifs** : réunir seulement « Marie Skłodowska-Curie Actions (MSCA) » (Horizon Europe) et « Marie-Sklodowska-Curie Actions » (Horizon 2020). Les « Blanc international » restent séparés.
2. **D-41, variante A validée**, avec une demande : vérifier le lien de parenté des laboratoires.
3. **Graphique de base** : il montre les niveaux institutionnels (GE, PE, etc.) ; quand l'Université Paris-Saclay est choisie, il montre les facultés. Ce choix sera affiné plus tard.
4. **Anti-dérive et non-régression** : vérifier la DoD du projet, les prochaines étapes et les lots, et relancer.

## Réalisé

### Lien de parenté des laboratoires (vérification avant écriture)

Contrôles faits sur le référentiel (S67, 484 lignes) avant toute écriture :

- **Unités fermées** : 97 ont un RNSR.
  - 32 ont un successeur RNSR chargé ; leurs participations passent au successeur par D-31.
  - 57 n'en ont pas ; elles ne sont pas chargées, selon la variante A. Projets perdus mesurés : voir le tableau.
- **Successeurs absents du référentiel** : quatre unités chargées ont un successeur RNSR qui n'y figure pas (LBPA, RaMo-IT, FTICR, CEPS). Nouvelle règle : le successeur est rattaché au nœud de laboratoire de son prédécesseur et à ses ensembles. Les participations publiées sous le nouveau numéro comptent donc pour la même unité, sans créer un second laboratoire du même nom.
- **Unités sans RNSR** : six sont déjà au périmètre sous un sigle identique et unique (IDMIT, MIMOSA, NEXTIO, ONRECAP, S2CM, SGLS). Elles sont rattachées par ce sigle exact. MIMOSA et NEXTIO portent les numéros des successeurs d'ITIC et d'INTIM, fermées : le lien est cohérent. Les autres unités sans RNSR partent en file de revue (12 cas ouverts).
  - TSM et PHARMAcoligo sont des unités propres UVSQ / UEVE : la variante A les exclut.
- **RNSR en double** : l'unité active l'emporte sur l'unité fermée. Cas traités : MTS contre SPI ; Neuro-Bicêtre contre DHNS et une ligne sans sigle ; Dynamo contre une ligne sans sigle ; SPC contre SEARS.
- **Équipes** (niveau « équipe ») :
  - ILDA et TAU, actives, ont leur propre RNSR et restent des nœuds de laboratoire, comme avant ;
  - LIMSI, fermée, passe à LISN par la succession RNSR ;
  - « Neuroimaging and Psychiatry », fermée, a un successeur hors du référentiel.
  - Aucune source ouverte ne donne le rattachement d'une équipe à son laboratoire : point soumis au porteur.

### Écritures en production (accord du porteur)

1. **Sauvegarde** : branche Neon `sauvegarde-avant-d41-2026-12-16` (`br-still-recipe-bghvj13w`), sans calcul, copie de `production` avant toute écriture.
2. **MSCA** : libellé d'Horizon Europe repris pour `EC:H2020/MSCA`, avec une source de la Commission dans [`libelles_dispositifs_sources.yaml`](../config/referentiels/libelles_dispositifs_sources.yaml). La table des 588 dispositifs a l'empreinte attendue (`6abe686ab650406c07b04855a5738496`).
3. **Périmètre iso** : script de `rpf referentiel iso` (variante A), appliqué en une transaction.
   - Il a d'abord été éprouvé sur une copie locale de la base reconstruite ; une forme compacte de la même transaction a été vérifiée identique en local.
   - Après écriture, les empreintes de `org_perimeter`, `perimeter_node` et des cas en revue sont identiques en production et en local.
4. **Actions GitHub** :
   - [`rattachement`, exécution 49918518976](https://github.com/RJMILLMAN/ResearchProjectsFunding_topicsearch/actions/runs/49918518976) : `rpf link` et `rpf db refresh` ;
   - [`requetes`, exécution 49918745102](https://github.com/RJMILLMAN/ResearchProjectsFunding_topicsearch/actions/runs/49918745102) : 92 projets, dont 31 en confiance haute ;
   - [`rapport-couverture`, exécution 49919184369](https://github.com/RJMILLMAN/ResearchProjectsFunding_topicsearch/actions/runs/49919184369), en lecture seule.

| Mesure en production | Avant | Après |
|---|---:|---:|
| Projets du grand établissement | 4 856 | 4 884 |
| dont appels 2022-2026 | 2 110 | 2 123 |
| Projets de la composante PE | 542 | 2 973 |
| Projets des établissements-composantes | 1 369 | 1 466 |
| Nœuds de laboratoire | 258 | 229 |
| Handicap, grand établissement, 2022-2026 | 43 | 41 |

- **63 projets sortent** : ils ne tenaient qu'à une unité propre UVSQ / UEVE (IBISC, CHCSC, DYPAC, CEARC, LISV…), à une unité hors site (ABI, ILLS) ou à l'ancien numéro de SOLEIL.
- **91 projets entrent** : surtout ceux du centre Inria de Saclay (`200818248E`) et du CES (`200612823S`), que le référentiel range dans le grand établissement.
  - Le centre Inria était jusqu'ici compté à part (D-27).

### Application

- **Graphique des ensembles** (`niveauEnsembles` dans [`filtres.ts`](../app/src/lib/filtres.ts)) :
  - par défaut, les ensembles du grand établissement seulement (composantes du PE, établissements-composantes, unités propres des organismes, UMR avec l'UVSQ ou l'UEVE, universités associées, unités mixtes entre organismes) ;
  - avec l'Université Paris-Saclay (PE ou une faculté), les facultés ;
  - avec les établissements-composantes, ceux-ci.
  - Le titre suit le niveau choisi.
- **Ligne de source** : une échelle choisie en entier s'affiche par son nom (« Université Paris-Saclay (composante PE) ») et non par son code.
- **Page Méthode** : le paragraphe sur le périmètre décrit le référentiel des unités.
- **Documentation** : [`docs/perimetres.md`](../docs/perimetres.md) gagne une section D-41 ; S67 est ajoutée au catalogue [`config/sources.yaml`](../config/sources.yaml), qui compte maintenant 67 sources. S67 est marquée interne : elle n'est pas affichée sur la page Sources.

### Contrôle de la DoD de M3.7

| Mesure | Rapport de couverture (en production) | Application (même base) |
|---|---|---|
| Thème handicap, grand établissement | 84 projets, dont 30 en confiance haute | 84 et 30 |
| Thème handicap, appels 2022-2026 | 41 | 41 |

La liste s'exporte en CSV, en Excel et en PowerPoint ; M3.7 est cochée.

## Vérification

- **Pipeline** : 146 tests, dont 7 nouveaux pour le périmètre iso ; Ruff sans erreur.
- **Application** : 15 tests, `tsc`, `next build`, vérificateur Mantine à 0 erreur et 0 avertissement ; aucun code D-xx ni Sxx dans les pages et les exports.
- **Données internes hors du dépôt** : le script SQL du périmètre (`pipeline/data/staging/`) n'est pas versé ; `pipeline/data/` est ajouté à `.gitignore`. La colonne de validation du fichier transmis est lue sous un nom générique.
- **Rendu local** du graphique : grand établissement (six ensembles), PE (sept nœuds : cinq facultés et deux signatures génériques).

## Décisions

- **D-41** (porteur, 16/12/2026) : variante A, avec les règles de parenté décrites plus haut.

## Sources consultées

- S67 (interne, empreinte `0499e87a…`) ; table des successions RNSR (D-31) ; [histoire des actions Marie Skłodowska-Curie](https://marie-sklodowska-curie-actions.ec.europa.eu/about-msca/the-history-of-the-msca) (Commission européenne).

## Points ouverts / suite

- **Pour le porteur** :
  - centre Inria et CES comptés dans le grand établissement par le référentiel, à confirmer au regard de D-27 ;
  - rattachement des équipes ILDA et TAU au LISN : aucune source ouverte trouvée ;
  - 12 unités sans RNSR en revue.
- **Reconstruction (D-35)** : `rpf reconstruire` charge encore S56. À adapter pour charger S67, à inscrire en M4.
