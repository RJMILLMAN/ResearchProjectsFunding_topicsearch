# 0074 · 2026-12-17 · Périmètres par tutelles

- **Jalon / tâches** : M1.6 (périmètre), M3.2 (vue par périmètre), révision de D-41
- **Commit** : « Périmètres par tutelles : référentiel, graphique et menu » (Journal: 0074)

## Contexte

Demandes du porteur du 17/12/2026, en lecture seule d'abord, puis avec son accord pour la production :

1. **Structures** : le référentiel consolidé de départ (S56, 258 structures) est la bonne liste. Le référentiel des unités du 16/12/2026 (S67) ne sert qu'aux facultés et établissements-composantes (colonnes H et I). Table de validation produite (artefact « Périmètre : facultés et établissements-composantes à valider »), validée ligne à ligne. Les établissements-composantes de S56 absents de S67 sont gardés.
2. **Définition des périmètres** transmise par la Direction de la recherche (S68) : périmètres définis par les tutelles des laboratoires, en cascade.
   - Vue de base : Grand établissement ; Grand établissement et universités partenaires ; Organismes de recherche partenaires ; Établissements composantes ; Périmètre composantes.
   - Exceptions signalées : CESP dans le périmètre composantes, GÉMAC dans les organismes.
3. **Menu Périmètre** : arborescence par niveaux dans le menu déroulant, sans fenêtre surgissante, choix unique ou multiple, bouton Valider. Modèle : « Parcourir les structures » de choisirleservicepublic.gouv.fr.
4. **Graphique** « Projets par périmètres institutionnels Paris-Saclay », avec un interrupteur qui détaille chaque périmètre par établissement, en retrait.
5. **Retour arrière** prévu avant toute écriture.

## Réalisé

### Référentiel par tutelles

- **Classement** des 258 structures (fichier interne, non versé, empreinte SHA-256 dans [`referentiel_tutelles.py`](../pipeline/src/rpf/link/referentiel_tutelles.py)).
  - Tutelles lues au RNSR (S48) par l'API tabulaire de data.gouv.fr ; le portail du ministère reste bloqué depuis l'environnement d'exécution.
  - Type « établissement tutelle » seulement.
- **Choix du porteur** (questions du 17/12/2026) :
  - détail du menu exclusif : un laboratoire n'apparaît que dans son périmètre ;
  - le RNSR prime pour les 18 écarts avec le référentiel validé ;
  - les 8 structures sans organisme connu sont vérifiées au RNSR et rangées par la règle.
- **Détail des écarts et du chargement** : [`docs/perimetres.md`](../docs/perimetres.md), section « Périmètres par tutelles ».
- **Configuration** : [`config/perimetres_tutelles.yaml`](../config/perimetres_tutelles.yaml) décrit les échelles GE, UA, ENT et LABO, les nœuds, les participations sans laboratoire et les successeurs.
- **Commande** `rpf referentiel tutelles` ([`cli.py`](../pipeline/src/rpf/cli.py)) : une transaction qui remplace tout le périmètre de l'établissement.
  - Une valeur inconnue ou incohérente arrête la génération.
  - Tests : [`test_referentiel_tutelles.py`](../pipeline/tests/test_referentiel_tutelles.py).
- **Migration 0010** ([`0010_perimetres_tutelles.sql`](../db/migrations/0010_perimetres_tutelles.sql)) : vue `app_noeud_laboratoire`, qui donne les nœuds de chaque laboratoire pour le menu.
  - Lecture accordée au rôle de l'application ([`droits.sql`](../db/droits.sql)).
  - Ajoutée à [`schema.sql`](../db/schema.sql).

### Écritures en production (accord du porteur du 17/12/2026)

1. **Sauvegarde** : branche Neon `sauvegarde-avant-tutelles-2026-12-17` (`br-twilight-bread-bg8vg7vf`), sans calcul. La branche du 16/12/2026 garde l'état d'avant la variante A.
   - Étiquette git `sauvegarde-avant-tutelles-2026-12-17` sur le commit `f728014`, créée en local seulement : le proxy refuse l'envoi d'étiquettes. Retour arrière du code : revenir à `f728014`.
2. **Migration 0010** : essai sur une branche temporaire (368 liens sur le périmètre d'alors, droit de lecture vérifié), puis production.
3. **Périmètre** : une transaction de onze instructions, terminée par un contrôle qui annule tout si l'empreinte diffère.
   - Empreinte obtenue : `c90210bc062afc38f2224603a44f1ebb`, identique à la base locale.
   - Index de recherche rafraîchi dans la même transaction (5 392 projets).
   - Les 12 cas de périmètre ambigu de la variante A sont soldés.
4. **Action `requetes`** : [exécution 50121416175](https://github.com/RJMILLMAN/ResearchProjectsFunding_topicsearch/actions/runs/50121416175).

| Mesure en production | Avant (variante A) | Après |
|---|---:|---:|
| Projets du grand établissement | 4 884 | 4 687 |
| Grand établissement et universités partenaires | sans objet | 4 852 |
| Organismes de recherche partenaires | sans objet | 1 341 |
| Établissements composantes | 1 466 | 486 |
| Périmètre composantes (composante PE) | 2 973 | 3 281 |
| Nœuds de laboratoire | 229 | 256 |
| Projets servis par l'application | 5 425 | 5 392 |

- **Grand établissement** : il perd les unités propres UVSQ / Évry (dans la barre avec les universités partenaires), le centre Inria et le CES, que la variante A avait ajoutés.
- **Établissements composantes** : le périmètre ne compte plus que les laboratoires dont l'Université n'est pas tutelle, d'où la baisse.

### Application

- **Menu Périmètre** ([`SelecteurPerimetre.tsx`](../app/src/components/SelecteurPerimetre.tsx), règles dans [`perimetres.ts`](../app/src/lib/perimetres.ts), tests dans [`perimetres.test.ts`](../app/src/lib/perimetres.test.ts)) :
  - arborescence à cases à cocher sous le champ, avec dépliage par niveau ;
  - recherche avec suggestions sur tous les niveaux ;
  - bouton Valider en bas du menu.
  - Décocher un enfant remplace le parent choisi par ses autres enfants ; un laboratoire sous deux organismes est coché ou décoché partout.
- **Graphique** « Projets par périmètres institutionnels Paris-Saclay » ([`page.tsx`](../app/src/app/page.tsx), [`requetes.ts`](../app/src/lib/requetes.ts)) :
  - vue de base, dans l'ordre de la définition et quel que soit le choix du menu ;
  - interrupteur « Détail par établissement », en bas à droite : chaque périmètre suivi de ses établissements, organismes ou facultés, en retrait et par nombre de projets ([`Graphique.tsx`](../app/src/components/Graphique/Graphique.tsx)) ;
  - un seul périmètre choisi : son détail, par nombre de projets.
- **Exports** :
  - PowerPoint : diapositive « par périmètre institutionnel » ;
  - Excel : onglet « Périmètres ».
- **Page Méthode** : la section Périmètre décrit la règle par tutelles.
- **Ligne de source et assistant** : libellé de la sélection (« grand établissement et universités partenaires », etc.).
- **Anciennes adresses** (`perimetre=PE`) : ignorées et signalées, comme toute valeur inconnue.

## Décisions

- **D-41 révisée le 17/12/2026** par le porteur : périmètres par tutelles, détail exclusif, RNSR prioritaire sur les écarts.
- **Ordre des barres** : la vue de base garde l'ordre de la définition ; le détail de chaque périmètre est trié par nombre de projets.

## Sources consultées

- **RNSR, structures actives** (S48) : [ressource data.gouv.fr](https://www.data.gouv.fr/datasets/structures-de-recherche-publiques-actives-1), API tabulaire, ressource `d6c58b36-cbc0-4dac-8bff-9bb2694b010e`, lue le 17/12/2026 (4 759 structures).
- **Définition des périmètres** (S68), interne.
- **Référentiel des unités** (S67), interne : colonnes faculté et établissement-composante.
- **Référentiel consolidé** (S56), interne.

## Points ouverts / suite

- **Reconstruction** : `rpf reconstruire` doit enchaîner `rpf referentiel tutelles` (parking lot mis à jour).
- **Contrôle RNSR des 240 structures sans écart** : à refaire à chaque mise à jour du RNSR ; aucune automatisation sans accord.
- **IHES** : présent dans la définition, avec un seul laboratoire (LAG) et aucun projet pour l'instant.
- **Captures** à 1400 et 390 px : menu, menu déplié, recherche, graphique de base et détaillé, détail des organismes et du périmètre composantes ; inventaire de la page d'accueil avant et après (liens, bulles, textes) sans perte hors périmètre.
