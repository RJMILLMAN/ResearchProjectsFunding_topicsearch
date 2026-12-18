# handoff.md : point d'entrée d'une nouvelle session

Instantané du 18/12/2026 (journal 0078). M4 est le jalon actif depuis la clôture de M2, avec M3 en parallèle (D-23, D-36). M7.2 et M8.2 ont été avancés à la demande du porteur, sans ouvrir leur jalon. Ce fichier résume et oriente ; en cas d'écart, [`todo-list.md`](todo-list.md) et le [journal](journal.md) font foi.

## 1. Mission

Construire une base, mise à jour régulièrement, qui collecte, dédoublonne et rattache aux structures de recherche les projets financés (Europe, national, régions, financeurs publics et privés quand une source ouverte existe). L'exposer dans un tableau de bord public (https://projets-recherche-finances.vercel.app) : périmètres, financeurs, dispositifs, thématiques, thèmes, recherche, exports PNG, CSV, PowerPoint et Excel.

Une interface conversationnelle est prévue en M8. D-34 a déplacé les modèles vers ILaaS, la fédération de l'ESR ([S66](docs/sources.md#s66)) : un assistant intégré à l'application traduit déjà les questions en filtres.

Vocation nationale (D-12) : chaque établissement définit son périmètre. L'Université Paris-Saclay (`UPSACLAY`) est le seul établissement visé jusqu'au jalon M9. Une charte par établissement existe dans l'application (`app/src/charte/`).

## 2. Où en est-on

| Jalon | État |
|---|---|
| M0 Cadrage | ✅ |
| M1 Référentiels et modèle de données | ✅ clos le 14/12/2026. M1.6 (réalignement sur le référentiel AppliLabo / CRISalid) reste ouverte, hors DoD |
| M2 Ingestion du lot 1 | ✅ clos le 16/12/2026 (journal 0065). 44 648 projets, 296 500 participations, [rapport de couverture](docs/rapport-couverture-lot1.md) |
| **M3 Tableau de bord (en parallèle, D-23 puis D-36)** | En ligne (D-09, public). **4 687 projets au grand établissement, 4 852 avec les universités associées** (périmètres par tutelles, 17/12/2026). Fait : vue d'ensemble, liste, fiche, dispositifs, méthode, sources, thèmes, exports, visite guidée, recherche avancée. M3.7 cochée. Restent M3.2 à M3.4 et M3.6 (à faire valider), M3.8 (réglette et calendrier) |
| M7 Export PowerPoint | M7.1 ✅ ; M7.2 en première version : PowerPoint et Excel de la sélection, à faire valider par le porteur |
| M8 Interface conversationnelle | M8.2 en première version (assistant ILaaS). Restent M8.1 (banc d'essai), M8.1 bis (serveur MCP), M8.3 |
| **M4 Mise à jour régulière (actif, D-36)** | DoD : exécution planifiée qui tourne seule pendant 4 semaines, chaque exécution trace son `ingestion_run`, alerte en cas d'échec ; au plus tôt mi-janvier 2027. M4.0 et M4.3 faits ; première exécution planifiée le lundi 21/12/2026 à 03:17 UTC (M4.1) |
| M5, M6, M9 | Non commencés |

**Périmètres** (révision de D-41, 17/12/2026, [`docs/perimetres.md`](docs/perimetres.md#périmètres-par-tutelles)) : chaque laboratoire du référentiel consolidé (S56, 258 structures) entre dans un seul périmètre selon ses tutelles, en cascade :
- Périmètre composantes (l'Université est tutelle ; détail par faculté) ;
- sinon Établissements composantes (AgroParisTech, CentraleSupélec, ENS Paris-Saclay, Institut d'Optique) ;
- sinon Organismes de recherche partenaires (CEA, CNRS, IHES, INRAE, Inria, ONERA, Inserm) ;
- ces trois forment le grand établissement ; les universités associées (UVSQ, Évry) sont hors grand établissement.

Exceptions : CESP en Périmètre composantes, GÉMAC en Organismes. Écarts au référentiel interne tranchés par le RNSR (18 cas) ; 8 structures inconnues classées d'après le RNSR. Définition et classement : Direction de la recherche et de la valorisation (S68, interne, non versionné : `pipeline/data/perimetre_tutelles_2026-12-17.csv`, empreinte contrôlée par `rpf referentiel tutelles`).

En production : échelles GE (3 nœuds), UA, ENT (facultés, établissements, organismes, UVSQ, UEVE), LABO (256) ; `assigned_by` `TUT:2026-12-17` ; empreinte `c90210bc062afc38f2224603a44f1ebb`. Projets : PE 3 281, ETAB 486, ORG 1 341. Laboratoires : PE 129, ETAB 4 (LMPS, CB, OPIS, CRD), ORG 96, UA 27.

**Période couverte** (D-05) : depuis 2010 pour l'ANR, depuis 2014 pour l'Union européenne.

## 3. Ce qui a changé les 17 et 18/12/2026 (journaux 0074 à 0078)

- **Périmètres par tutelles** (0074, révision de D-41) : [`config/perimetres_tutelles.yaml`](config/perimetres_tutelles.yaml), module `referentiel_tutelles.py`, commande `rpf referentiel tutelles`, migration 0010 (vue `app_noeud_laboratoire`), source S68. Écriture en production en une transaction avec garde d'empreinte, après accord. Graphique « Projets par périmètres institutionnels Paris-Saclay » et menu Périmètre arborescent ; onglet « Périmètres » de l'Excel.
- **Menu Périmètre** (0075, 0076) : premier niveau sélectionnable, traits courts entre les groupes, ordre Grand établissement, Universités associées / Périmètre composantes / Établissements composantes / Organismes ; recherche avec suggestions (le champ se vide après un choix) ; réouverture rapide (plus de piège à focus, suggestions seulement pendant la saisie) ; indicateur pendant le calcul.
- **Graphique des périmètres** (0076) : barres triées par volume ; interrupteur « Détail par établissement » (taille de l'interrupteur d'export), aussi sur « Projets de la sélection, par périmètre institutionnel ».
- **Visite guidée** (0076) : démarre seule à la première visite (clé `rpf-visite-guidee-vue` du stockage local).
- **Recherche avancée** (0077, D-43) : formulaire « opérateur, champ, termes » ([`avancee.ts`](app/src/lib/avancee.ts), [`RechercheAvancee.tsx`](app/src/components/RechercheAvancee.tsx)), paramètre `av` compressé au-delà de 1 500 caractères ; choisir le thème versionné remplit le formulaire (transparence) ; bulle des opérateurs sur la barre de recherche. Parité vérifiée avec `rpf requetes appliquer` (93 projets, 78 au grand établissement).
- **Recherche sémantique** : inscrite au parking lot le 18/12/2026, sans action (validation du porteur).
- **Documentation** (0078) : `handoff.md`, `README.md`, `CLAUDE.md`, [`docs/tableau-de-bord.md`](docs/tableau-de-bord.md), [`docs/modele-donnees.md`](docs/modele-donnees.md), [`docs/reconstruction.md`](docs/reconstruction.md), `app/README.md`, `todo-list.md` remis à jour.

Rappels du 16/12/2026 (journaux 0051 à 0073) : graphiques et exports, thèmes OpenAlex (D-32, seuil 0,845), Mantine, assistant ILaaS (D-34), reconstruction (D-35), M3.7 et D-42, site et exports sans codes, périmètre iso (D-41 variante A, remplacée le 17/12).

**Points de retour arrière** : branche Neon `sauvegarde-avant-tutelles-2026-12-17` (`br-twilight-bread-bg8vg7vf`, état avant les tutelles) et `br-still-recipe-bghvj13w` (avant la variante A) ; commit `f728014` (dépôt avant les tutelles ; l'étiquette git n'a pas pu être poussée, refus du proxy).

## 4. Prochaines tâches

En attente du porteur :

1. **Libellés français des thèmes** : aucun libellé écrit (0 sur 4 516). L'essai sur 120 thèmes (run 49781929109) est concluant. Lancer l'action `traduction` **seulement avec son accord**, puis vérifier fiche, graphiques, exports (changer les clés `vue-ensemble-v14`, `fiche-v7`).
2. **Validation de M7.2** (exports), puis reprise du gabarit `modele_paris-saclay.pptx`.
3. **Conditions d'usage d'Aristote** pour un site public et quota réel de la clé (parking lot).

Chemin critique du jalon actif (M4) :

4. **M4.1** : vérifier la première exécution planifiée (lundi 21/12/2026, 03:17 UTC : `gh run list --workflow ingest.yml`), contrôle des volumes compris, puis cocher.
5. **M4.2** : comptes des enregistrements nouveaux, modifiés et retirés par exécution. Clôture de M4 après quatre semaines d'exécutions autonomes.
6. **Après chaque ingestion** : les périmètres par tutelles portent sur les laboratoires, pas sur les projets ; `rattachement` puis `requetes` suffisent. Un laboratoire nouveau ou une tutelle changée au RNSR demande une nouvelle version du fichier de classement (parking lot : pas de contrôle automatique).

Chemin critique de M3, en parallèle :

7. **M3.2 à M3.4, M3.6** : à faire valider par le porteur sur le site.
8. **M3.8** : réglette des années et calendrier des dates.

Au parking lot (ne pas traiter sans décision) :
- `rpf reconstruire` avec les périmètres par tutelles (aujourd'hui : S56, puis `rpf referentiel tutelles` à la main) ;
- contrôle automatique des tutelles au RNSR ;
- recherche sémantique (embeddings locaux, pgvector, environ 20 Mo ; préalables : accès Hugging Face, volume Neon, décision) ;
- seconde phase de D-32 avec `bge-m3` servi par ILaaS ;
- lots 2 et 3, bloqués par le volume de Neon (707 Mo sur 1 Go).

Suivis connus : IHES a un laboratoire (LAG) et 0 projet ; 24 projets dont l'aide du périmètre dépasse l'aide totale ; montant scanR de l'IPS à signaler ; `npm audit` (image-size, unzipper, glob, par pptxgenjs et exceljs, sans exposition).

## 5. Test d'acceptation : « projets de recherche liés au handicap » (D-17)

- **Besoin** : la liste des projets de recherche liés au handicap pour l'Université Paris-Saclay (DGSA), axe 4, action 1 du schéma directeur handicap 2025-2030 ([S58](docs/sources.md#s58)).
- **Définition commune** : [`config/requetes/handicap.yaml`](config/requetes/handicap.yaml), empreinte figée par [`pipeline/tests/test_requetes.py`](pipeline/tests/test_requetes.py). Toute modification passe par une décision journalisée.
- **Mesures actuelles** : 93 projets dans la base pour la requête ; **78 au grand établissement** (26 en confiance haute, 38 en 2022-2026) ; 85 avec les universités associées. Le passage de 84 à 78 (17/12/2026) vient des signatures UVSQ / Évry sans laboratoire (5, désormais universités associées) et d'un projet via le CES (1) ; validé par le porteur.
- **Ne pas confondre** avec la barre de recherche : « handicap » seul y donne 29 projets (plein texte et acronyme), la requête versionnée cherche des variantes en français et en anglais dans le titre, les mots-clés et le résumé.

## 6. Règles

Relire la section 0 de [`todo-list.md`](todo-list.md) avant chaque session, puis [`CLAUDE.md`](CLAUDE.md). Règles de la section 0 : un seul jalon actif, parking lot, aucune source hors lots, budget nul, pas de rattachement deviné, Done = vérifié, une tâche par session, les questions ouvertes ne se tranchent pas en codant.

Règles du porteur, toujours en vigueur :
- **Décisions** : ne jamais trancher une D-xx ; proposer, puis attendre.
- **Budget nul** : ILaaS est admis par D-34 (service mutualisé de l'ESR, rien n'est payé par le projet). Aucun autre service payant.
- **Données** : aucune donnée personnelle (ni nom de porteur ANR, ni champ `persons` de scanR) ; jamais de rattachement « au plus probable », la règle vaut aussi pour l'assistant.
- **Secrets** : ne jamais afficher une chaîne de connexion (`rpf.db.redact`) ; l'agent ne manipule ni mot de passe ni clé, et c'est le porteur qui crée les secrets.
- **Git** : pas de `--force` ; ne pas modifier le dépôt OpenAlex-PartenairePrive.
- **Réseau** : signaler tout domaine bloqué au lieu de le contourner.
- **Production** : chaque écriture et chaque migration en production attend un accord explicite du porteur.

Garde-fous **en place** :
- `pytest` et `ruff` (pipeline), `npm test`, `tsc` et `next build` (application) passent avant tout commit ; la CI ([`ci.yml`](.github/workflows/ci.yml)) est verte ;
- une entrée de journal par commit (`python scripts/new_journal_entry.py "titre"`, pied `Journal: NNNN`), travail sur `main` ;
- exécution planifiée hebdomadaire et contrôle des volumes avant chargement ([`docs/mise-a-jour.md`](docs/mise-a-jour.md), D-37, D-38) : l'exécution s'arrête sans rien charger au-delà de -5 % ou +20 % de projets par source, ou de 900 Mo ;
- reconstruction depuis zéro ([`docs/reconstruction.md`](docs/reconstruction.md), D-35) : `rpf reconstruire` refuse toute base non vide ; toute modification du schéma ou d'un référentiel doit garder la reconstruction identique à la production (bilan et empreintes de la procédure) ; une migration qui ajoute un droit le reporte aussi dans [`db/droits.sql`](db/droits.sql) ;
- toute modification de [`db/schema.sql`](db/schema.sql) passe par une migration (`db/migrations/`, dernière : 0010) sur une branche Neon temporaire, vérifiée, puis reportée sur `production` ; pas de point-virgule dans les commentaires SQL ;
- empreinte MD5 de chaque chargement de référentiel ; clés de dédoublonnage couvertes par [`test_keys.py`](pipeline/tests/test_keys.py) ; jeu de dédoublonnage figé ([`test_dedup_cases.py`](pipeline/tests/test_dedup_cases.py)) ;
- interface : vérificateur du skill mantine-ui (0 erreur, 0 avertissement), inventaire avant et après de toute refonte (textes, liens, bulles), captures à 1400 px et à 390 px ;
- assistant :
  - le modèle ne lit pas la base ;
  - noms résolus par égalité exacte, puis `lireFiltres` ;
  - résumé des filtres écrit par l'application ;
  - plafond par jour ;
  - le rôle de l'application n'écrit que par `app_assistant_compter`.

Garde-fous **à construire** (ne pas les supposer actifs) :
- les comptes par exécution des enregistrements nouveaux, modifiés et retirés (M4.2) ;
- le banc d'essai de l'assistant (M8.1).

Données publiques : **le dépôt est public**. Ne jamais y recopier les tables privées (S56, S57, S68, fichier de classement des tutelles), des statuts internes ou des noms de personnes (y compris des personnes qui ont fourni un référentiel). Les données brutes vont dans des versions GitHub (D-13), pas dans git.

## 7. Environnement de travail

- **Base** : Neon, projet `morning-mud-77939119`, branche `production` (`br-wandering-cake-bgj6kx7p`), PostgreSQL 18, environ 707 Mo sur 1 Go. Dans une session cloud, passer par le connecteur MCP Neon : `run_sql`, `prepare_database_migration` puis `complete_database_migration` (avec accord).
- **Lecture par l'application** :
  - variable Vercel `DATABASE_URL_LECTURE`, rôle `rpf_app_lecture` (`default_transaction_read_only`, 15 s), qui hérite de `rpf_lecture_vues` (`SELECT` sur les vues `app_*`, exécution de `app_assistant_compter`) ;
  - ne jamais créer un tel rôle dans la console Neon : il hériterait de `neon_superuser`.
- **Vercel** :
  - projet `prj_JOoNOxTpZST7NAlwjHAQNWo4XjZH` (équipe `rjmillman`), dossier racine `app`, Next.js 16, Mantine 9.9.1 ;
  - variables : `DATABASE_URL_LECTURE`, `ILAAS_API_KEY`, et en option `ILAAS_MODELE`, `ASSISTANT_QUOTA_JOUR`, `ILAAS_URL` ([`.env.example`](.env.example)) ;
  - après chaque push, contrôler que le statut Vercel du commit est `success`, puis les pages publiques ;
  - caches `unstable_cache` d'une heure : changer la clé (`options-v7`, `vue-ensemble-v14`, `liste-v6`, `fiche-v7`, `dispositifs-v1`, `avancee-v1`) quand une requête change.
- **GitHub Actions** ([`ingest.yml`](.github/workflows/ingest.yml), lancement manuel et exécution hebdomadaire du lundi) :
  - actions disponibles : `controle-connexion`, `ingestion`, `libelles-s61`, `successions-rnsr`, `rattachement`, `rapport-couverture`, `themes-calibration`, `themes`, `llm-modeles`, `traduction-essai`, `traduction`, `requetes` ;
  - secrets : `DATABASE_URL`, `DATABASE_URL_UNPOOLED`, `CONTACT_EMAIL`, `ILAAS_API_KEY` ;
  - lancer : `gh workflow run ingest.yml -R RJMILLMAN/ResearchProjectsFunding_topicsearch --ref main -f action=<action>` ;
  - lire le journal d'une exécution : `gh run view <id> --log | cut -f3-`.
- **ILaaS** : `https://llm.aristote.education/v1` (compatible OpenAI), joignable depuis la session.
  - Modèles de la clé : bge-m3, bge-reranker-v2-m3, gemma-4-31b, llama-3.1-8b, mistral-medium-latest, mistral-small-4-119b, qwen-3.8-27b.
  - Choix actuels : assistant `mistral-small-4-119b`, traduction `mistral-medium-latest` ([`themes.yaml`](config/themes.yaml)).
- **Bases locales de test** (PostgreSQL 16, `pg_ctlcluster 16 main start`, à relancer après un redémarrage) :
  - `rpf_t2` pour les tests du pipeline (`TEST_DATABASE_URL`, lancés en tant que `postgres`) ;
  - `rpf_test` pour l'application, données fictives, migrations 0007 et 0008 appliquées : `DATABASE_URL_LECTURE=postgresql://rpf_app_lecture:local-test-only-xyz@localhost:5432/rpf_test` ;
  - essai de l'assistant sans clé réelle : faux service compatible OpenAI (`ILAAS_URL=http://127.0.0.1:4010/v1`) ;
  - `rpf_tut` (et `rpf_tut2`) : état des périmètres par tutelles, structure identique à la production, pour l'application locale (`DATABASE_URL_LECTURE=postgresql://postgres:local-test-only@localhost:5432/rpf_tut npx next start -p 3100`) ; `rpf_iso_a2` : état d'avant les tutelles ; `rpf_reco` : état S56 ;
  - jamais de copie des données de production dans le dépôt.
- **Réseau bloqué depuis la session** : data.anr.fr, static.data.gouv.fr, data.enseignementsup-recherche.gouv.fr, Hugging Face, Cirrus (privé). Ce qui les demande passe par GitHub Actions. api.openalex.org et llm.aristote.education répondent.

## 8. Décisions

Ouverte : **D-10** (licence du code ; données sous ODbL, D-20).

Décidées, détail et dates en section 2 de [`todo-list.md`](todo-list.md) : D-01 à D-09, D-11 à D-43. Les plus récentes :
- **D-29** : libellés des dispositifs ;
- **D-30** : recherche plein texte native ;
- **D-31** : successions RNSR ;
- **D-32** : thèmes OpenAlex, seuil 0,845 ;
- **D-33** : fusion exacte des participations répétées, montant scanR à défaut plafonné ;
- **D-34** : ILaaS pour l'assistant, Open WebUI et le pipeline, usage limité à un utilisateur ; elle révise D-07 et D-28 ;
- **D-35** : commande de reconstruction sur base vide seulement, thèmes et traductions hors de la commande, S56 lu en lecture seule, action GitHub `reconstruction` renvoyée à plus tard ;
- **D-36** : M2 clos, M4 ouvert, M3 continue en parallèle (seconde exception à la règle 1) ;
- **D-37 à D-40** : exécution hebdomadaire (lundi 03:17 UTC), alerte de GitHub et seuils de volume avant chargement, archives toutes gardées, thèmes hors planification ;
- **D-41** (révisée le 17/12/2026) : périmètres par tutelles, chaque laboratoire dans un seul périmètre, RNSR en cas d'écart ;
- **D-42** : PowerPoint avec ou sans montants, ordre et vues calculées du tableau de bord ;
- **D-43** (18/12/2026) : recherche avancée, thème versionné lu dans le formulaire, bulle des opérateurs.

## 9. Commandes

```bash
cd pipeline && pip install -e ".[dev]" && pytest && ruff check .
rpf db check                          # connexion, sans afficher la chaîne
rpf ingest --source S09               # staging d'une source (S01, S09, S10, S28 à S31)
rpf load --source S09                 # chargement du staging (M2.4) ; rpf archive (M2.8)
rpf link && rpf db refresh            # rattachement (M2.6) puis vue de recherche
rpf dedup                             # doublons probables en revue (M2.5)
rpf rapport couverture                # rapport M2.7
rpf reconstruire --perimetre-source <S56> --depuis-version <brut-lot-1-...>   # D-35, base VIDE seulement
rpf controle-volumes --source S09 S10 ...   # M4.3 (D-38) : code de sortie 1 si un seuil est franchi
rpf referentiel tutelles --source <fichier de classement> [--sortie f.sql]   # périmètres par tutelles (production)
rpf referentiel perimetre|financeurs|institutions|dispositifs|libelles|successions|alias
rpf requetes appliquer                # projets des requêtes versionnées (action requetes)
rpf themes openalex [--seuil X] [--ecrire]     # D-32 (dans GitHub Actions)
rpf llm modeles                       # D-34, modèles de la clé ILaaS
rpf themes traduire [--modele M] [--limite N] [--ecrire]   # D-34
cd app && npm test && npx tsc --noEmit && npx next build && npx next start -p 3100
python scripts/render_sources_doc.py  # après toute modification de config/sources.yaml (68 sources)
python scripts/build_app_data.py      # après une modification des référentiels
python scripts/new_journal_entry.py "titre"
```

## 10. Carte du dépôt

[`config/`](config/) sources, périmètres par tutelles, financeurs, requêtes, référentiels, thèmes · [`db/schema.sql`](db/schema.sql) et [`db/migrations/`](db/migrations/) · [`pipeline/`](pipeline/) package `rpf` (dont `topics.py`, `llm.py`, `traduction.py`) · [`app/`](app/README.md) Next.js et Mantine (charte, assistant, exports) · [`docs/`](docs/) méthodes ([tableau de bord](docs/tableau-de-bord.md), [interface conversationnelle](docs/interface-conversationnelle.md), périmètres, dédoublonnage, sources) · [`journal/`](journal/) · [`todo-list.md`](todo-list.md) · [`CLAUDE.md`](CLAUDE.md).

## Prompt de session

> Lis d'abord `handoff.md`, puis la section 0 de `todo-list.md`, `CLAUDE.md` et les trois dernières entrées du journal.
>
> Le jalon actif est M4, avec M3 en parallèle (D-23, D-36). M7.2 et M8.2 ont été avancés à ma demande, sans ouvrir leur jalon. Les périmètres de l'Université Paris-Saclay sont définis par les tutelles depuis le 17/12/2026 (révision de D-41). Ne commence ni M5 ni aucune autre tâche hors jalon sans mon accord : une idée nouvelle va au parking lot.
>
> Règles :
> - aucune D-xx ne se tranche à ma place : propose, puis attends ;
> - jamais de rattachement deviné : un cas non résolu va en `review_queue` ;
> - aucune donnée personnelle, ni nom de personne dans le dépôt ;
> - budget nul, ILaaS seul admis (D-34) ;
> - jamais de chaîne de connexion ni de clé affichée ; c'est moi qui crée les secrets ;
> - migrations sur une branche Neon temporaire, sans point-virgule dans les commentaires SQL ;
> - chaque écriture ou migration en production attend mon accord ;
> - pas de code D-xx ou Sxx ni de sigle non développé sur le site, l'Excel et le PowerPoint ;
> - interface en composants Mantine, vérificateur mantine-ui à 0 erreur ; pour une refonte, inventaire avant et après et captures à 1400 et 390 px ;
> - une entrée de journal par commit ; pytest et ruff, npm test, tsc et next build avant le commit ; push sur `main` sans `--force`, puis statut Vercel et pages publiques ;
> - signale tout domaine réseau bloqué au lieu de le contourner ;
> - une demande « in chat, read only » n'écrit rien.
>
> Le dépôt est public.
>
> Tâche de cette session : [à préciser].

## Prompt de relance entre jalons

> Le jalon M(n) est terminé : montre la *Definition of Done* cochée, les tests et l'entrée de journal. Ouvre le jalon M(n+1) seulement ; rappelle sa DoD et ses décisions bloquantes, liste ce que tu ne feras pas, et mets à jour `handoff.md`.
