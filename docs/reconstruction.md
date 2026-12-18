# Reconstruction de la base depuis zéro (DoD de M2, D-35)

Une commande, `rpf reconstruire`, remplit une base vide avec tout ce que contient la base de production, sans étape à la main. Elle prouve que la base se refait à partir du dépôt, des fichiers bruts archivés et du référentiel privé du périmètre. Décision D-35 du 16/12/2026 ([journal 0064](../journal/0064_2026-12-16_dod-de-m2-commande-unique-de-reconstruction-rpf-re.md)), code dans [`reconstruction.py`](../pipeline/src/rpf/reconstruction.py).

**Ce n'est pas la mise à jour régulière.** L'actualisation garde la base et y ajoute ce qui a changé chez les producteurs : action `ingestion` du [workflow](../.github/workflows/ingest.yml), planifiée en M4. La reconstruction sert en cas de perte de la base, de changement d'hébergement, pour un autre établissement (D-12), et pour vérifier que la production ne contient rien qui ait été fait à la main sans être consigné.

## Garde-fou

La commande refuse toute base qui contient déjà une table dans le schéma `public`, et s'arrête alors avant toute écriture. La base de production n'est jamais vide : elle ne peut pas être écrasée par erreur. Vider une base pour la reconstruire est une décision à part du porteur, après sauvegarde.

## Étapes

1. **Schéma et droits** : [`db/schema.sql`](../db/schema.sql), puis [`db/droits.sql`](../db/droits.sql). Ce second fichier regroupe les droits des migrations 0002, 0003, 0007 et 0008 : rôle `rpf_lecture_vues` sans connexion ni mot de passe, lecture des vues `app_*`, exécution de `app_assistant_compter`. Le rôle de connexion de l'application (`rpf_app_lecture`) est créé par le porteur, jamais par la commande ; s'il existe déjà sur l'instance, il reçoit `rpf_lecture_vues`.
2. **Référentiels**, chacun en une transaction, contrôlés en base :
   - financeurs ([`financeurs.yaml`](../config/financeurs.yaml)), empreinte MD5 ;
   - périmètre UPSACLAY depuis S56 ([`docs/perimetres.md`](perimetres.md)) : fichier privé, lu hors du dépôt public et contrôlé par son empreinte SHA-256, puis comptes de structures, de rattachements et de revues ;
   - institutions ([`upsaclay_institutions.yaml`](../config/referentiels/upsaclay_institutions.yaml)), empreinte MD5 ;
   - dispositifs et leurs libellés lisibles (D-29), empreinte MD5.
3. **Sources du lot 1**, dans l'ordre de priorité (S09, S10, S28 à S31, S01), avec leurs compléments (S60 pour S09, S27 pour S28 à S31) :
   - `--depuis-version <tag>` : fichiers bruts relus depuis une version GitHub du dépôt (D-13), reproductible. Chaque fichier est vérifié par l'empreinte de son original (`archives.json`), sauf les deux fichiers partenaires de l'ANR archivés sans leurs colonnes nominatives ;
   - sans cette option : téléchargement chez les producteurs, possible seulement là où data.anr.fr, static.data.gouv.fr et data.enseignementsup-recherche.gouv.fr répondent (GitHub Actions). Les fichiers ne sont alors pas archivés par la commande.
4. **Traitements** : doublons probables en revue (M2.5), rattachement (M2.6), vue de recherche (D-30), rapport de couverture (M2.7, `--rapport`), bilan chiffré.

Hors de la commande : les thèmes OpenAlex (D-32) et leurs libellés français (D-34). Ce sont des enrichissements, relancés ensuite par les actions `themes` et `traduction`.

## Commande

```bash
cd pipeline && pip install -e ".[db]"
export DATABASE_URL_UNPOOLED=...      # base cible VIDE, jamais affichée
rpf reconstruire \
  --perimetre-source <clone OpenAlex-PartenairePrive>/data/export/cdp/laboratoires.csv \
  --depuis-version brut-lot-1-49564767665 \
  --travail data/reconstruction \
  --rapport data/reconstruction/rapport_couverture.md
```

Options : `--tous-les-projets-ue` (D-24, base complète, offre Neon payante). Un jeton GitHub (`GH_TOKEN` ou `GITHUB_TOKEN`) est lu s'il existe, pour les limites de débit de l'API, sans être affiché. Durée mesurée le 16/12/2026 : une dizaine de minutes sur une machine à deux cœurs.

## Vérification du 16/12/2026

Base PostgreSQL locale vide, version `brut-lot-1-49564767665` (celle de la dernière ingestion de la production), comparée à la production en lecture seule, par les requêtes de `reconstruction.bilan` et par des empreintes MD5 du contenu :

| Contrôle | Base reconstruite | Production |
|---|---|---|
| Empreintes des financeurs, des institutions et des dispositifs | identiques | identiques |
| Laboratoires, rattachements, nœuds, organisations | 258, 628, 276, 274 | identiques |
| Projets par financeur et par source retenue | 44 648 | identiques |
| Participations : total, rattachées, fusionnées (D-33) | 296 500, 7 016, 815 | identiques |
| Participations, provenance et file de revue ouverte (empreintes ligne à ligne) | identiques | identiques |
| Projets par échelle UPSACLAY (GE, ETAB, PE, LABO) | 4 856, 1 369, 542, 3 980 | identiques (au 16/12/2026) |
| Vue de recherche | 5 396 lignes | identique |
| Rapport de couverture | identique au [rapport versionné](rapport-couverture-lot1.md), date mise à part | |

Écarts expliqués :

- **Historique de la file de revue** : la production garde 470 participations et 64 cas de périmètre en statut `resolu`, venus des chargements successifs ; une reconstruction n'a pas d'historique. Les entrées ouvertes sont identiques.
- **Aide des projets européens** : identique au centime près. Au-delà du centime, le connecteur PCRI additionne des montants en virgule flottante, et le dernier chiffre varie d'un chargement à l'autre (moins d'un centime par projet). Arrondir la somme au centime est au parking lot, à décider.
- **Ordre des colonnes** : les migrations ajoutent les colonnes en fin de table, `schema.sql` les place à leur rang logique. Mêmes tables, mêmes colonnes, mêmes types.

Le mode « téléchargement chez les producteurs » n'a pas pu être essayé depuis la session de l'agent (domaines bloqués) ; il reprend les connecteurs déjà utilisés par l'action `ingestion`.

## Suite

L'action GitHub `reconstruction` est au parking lot (D-35, point 3). Elle demande deux secrets créés par le porteur : l'adresse d'une base cible vide et un jeton de lecture du dépôt privé pour S56.

## Depuis le 17/12/2026 : périmètres par tutelles

La production porte désormais les périmètres par tutelles ([`docs/perimetres.md`](perimetres.md), révision de D-41), chargés par `rpf referentiel tutelles` depuis un fichier de classement interne. `rpf reconstruire` charge encore le schéma des ensembles de S56 : une base reconstruite doit ensuite recevoir `rpf referentiel tutelles`, puis `rpf db refresh` et l'action `requetes`. L'enchaînement automatique est au parking lot ([`todo-list.md`](../todo-list.md)).
