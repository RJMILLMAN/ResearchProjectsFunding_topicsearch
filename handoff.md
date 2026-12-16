# handoff.md : point d'entrée d'une nouvelle session

Instantané du 15/12/2026, M2 en cours et M3 en parallèle ([journal 0035](journal/0035_2026-12-15_m3-tableau-de-bord-dgsa-barre-de-filtres-vues-app-.md) : page d'accueil en tableau de bord). Il résume et oriente ; en cas d'écart, [`todo-list.md`](todo-list.md) et le [journal](journal.md) font foi. À mettre à jour à chaque changement de jalon.

## 1. Mission

Construire une base, mise à jour régulièrement, qui collecte, dédoublonne et rattache aux structures de recherche les projets financés (Europe, national, régions, financeurs publics et privés quand une source ouverte existe), et l'exposer dans un tableau de bord Vercel : périmètres, financeurs, dispositifs, thématiques, topics, exports PNG puis PPT. Une interface conversationnelle est prévue en fin de parcours (M8, après M7 : Open WebUI, modèle local via Ollama, serveur MCP en lecture seule, D-07).

Vocation nationale (D-12) : chaque établissement définit son périmètre ; l'Université Paris-Saclay (`UPSACLAY`) est le seul établissement visé jusqu'au jalon M9.

## 2. Où en est-on

| Jalon | État |
|---|---|
| M0 Cadrage | ✅ |
| M1 Référentiels et modèle de données | ✅ clos le 14/12/2026 : schéma sur Neon `production` (16 tables, 3 vues) ; périmètre UPSACLAY (275 nœuds, 258 laboratoires) ; 26 financeurs et 7 alias de programme ; 16 institutions (SIREN, Paysage, ROR, PIC avec provenance) ; 559 dispositifs ANR et Horizon Europe. M1.6 reste ouverte, hors DoD |
| **M2 Ingestion du lot 1 (actif)** | M2.1 à M2.8 faits ; [rapport de couverture](docs/rapport-couverture-lot1.md) le 15/12/2026 (laboratoires pilotes C2N, LSCE, I2BC, MICALIS entre 96,8 % et 99,0 %) ; **reste à la DoD de M2 : la commande unique qui reconstruit la base depuis zéro** ; base : 44 648 projets, 296 500 participations, **4 856 projets dans le périmètre UPSACLAY** (après D-31), environ 700 Mo sur 1 Go |
| **M3 Tableau de bord (en parallèle, D-23)** | Page d'accueil en tableau de bord pour la DGSA ([`docs/tableau-de-bord.md`](docs/tableau-de-bord.md)) : présentation et bulles « i », formulaire simplifié (périmètre en deux temps, laboratoires multiples) dans l'adresse, graphiques au choix avec export PNG (M3.5 faite), liste, fiche projet sur le modèle ANR, export CSV, emplacement de l'assistant (V2) en colonne de droite (journal 0045) ; vues `app_*` et rôle `rpf_app_lecture` (migration 0002), recherche indexée (D-30) ; bloc « Thèmes des projets » fait (D-32, seuil 0,845, journal 0058) ; restent M3.7 (requêtes versionnées) et M3.8 (réglette, calendrier) |
| M4 à M9 | Non commencés |

Périmètre : **les périmètres institutionnels actuels sont validés provisoirement** (14/12/2026). À réception du référentiel des structures de l'équipe AppliLabo / CRISalid, M1.6 fait un **nouveau run complet** des chargements de référentiel (périmètre, institutions) et compare les empreintes, pour que le projet soit iso avec le périmètre de l'analyse bibliométrique « handicap ». Écarts déjà connus : 484 unités contre 258 ici, unités propres UVSQ / UEVE exclues là-bas et incluses ici. Ne pas les corriger avant.

Période couverte (D-05, 14/12/2026) : depuis 2010 pour l'ANR, depuis 2014 pour l'Union européenne ; dans l'application, réglette des années et calendrier des dates (M3.8).

## 3. Prochaine tâche et chemin critique

Jalon actif : **M2**. Ordre proposé, guidé par le cas « handicap » :

1. ✅ **M2.2 connecteurs ANR_01 et ANR_02** (15/12/2026) : staging seul ; reste à lancer une fois l'action `ingestion` (S09 puis S10) pour valider le téléchargement réel ;
2. ✅ **M2.3 connecteurs PCRI** (15/12/2026) : Horizon Europe, H2020, ERC, MSCA, staging seul ; 29 parties Horizon 2020 au référentiel ; D-21 (organismes nationaux) et D-22 (titres et dates CORDIS) proposées ;
3. ✅ **M2.1 scanR** (15/12/2026) : staging seul, 4 306 projets du périmètre ;
   - **M3 en parallèle** (D-23) : itération 1 de l'application en ligne (référentiels, méthode, sources) ; itérations suivantes au fil de M2.4 à M2.7 ;
4. ✅ **M2.4 chargement en base** et **M2.8 archives** : premier chargement réel le 15/12/2026 (44 648 projets, 296 500 participations, 373 Mo sur 1 Go) ;
5. ✅ **M2.5 dédoublonnage** (15/12/2026) : clé native, 10 doublons probables en revue, jeu de test figé ; **relancer `lot-1`** pour corriger les DOI CORDIS décalés ;
6. ✅ **M2.6 rattachement** (15/12/2026) : identifiants exacts, D-21, D-25 et D-26 (alias, méthode CRISalid, à valider en V2) ; **4 542 projets dans le périmètre**, dont 177 (3,9 %) ne tiennent qu'à un alias ;
7. ✅ **M2.7 rapport de couverture** (15/12/2026) : [`docs/rapport-couverture-lot1.md`](docs/rapport-couverture-lot1.md), `rpf rapport couverture` ; D-31 (successions RNSR) appliquée ;
8. **M2.7** : laboratoires pilotes C2N, LSCE, I2BC, MICALIS ([journal 0038](journal/0038_2026-12-15_d-29-libelles-des-dispositifs-d-30-recherche-index.md)) ;
9. **M3, page d'accueil en tableau de bord** ([journal 0035](journal/0035_2026-12-15_m3-tableau-de-bord-dgsa-barre-de-filtres-vues-app-.md)) : D-03, D-04, D-11, D-27 et D-28 décidées ; itération de l'interface et M3.5 faites (journal 0045) ; D-33 (fusion des participations répétées) appliquée (journal 0046) ; D-32 faite avec multilingual-e5-small (journal 0058, bge-m3 en second temps) ; ensuite M3.7 (requête « handicap » versionnée, exemple DGSA « périmètre à 14 ») et M3.8.

Prérequis à lever avant l'ingestion (décisions du 15/12/2026, [journal 0019](journal/0019_2026-12-15_ingestion-par-github-actions-secrets-et-archives-b.md)) :

- **les ingestions tournent dans GitHub Actions** ([`ingest.yml`](.github/workflows/ingest.yml), lancement manuel) : le porteur crée les secrets `DATABASE_URL_UNPOOLED` et `DATABASE_URL` (procédure dans [`docs/architecture.md`](docs/architecture.md)) et vérifie avec l'action `controle-connexion`. L'agent ne peut pas les créer (proxy) et ne doit jamais afficher une chaîne de connexion ;
- **données brutes** (M2.8, D-13) : archives compressées jointes à des versions GitHub, stockage Neon écarté ;
- **D-03** (unité de compte) : à trancher après un test sur données réelles en M2.5 ; les connecteurs M2.2 et M2.3 avancent sans elle ;
- **chargement des projets** (M2.4) : migration préalable (titre et résumé anglais, code partenaire dans la clé de `participation`), voir [`docs/modele-donnees.md`](docs/modele-donnees.md#staging-anr-m22) ;
- **D-19** décidée le 15/12/2026 : complément AAPG (S60) appliqué au staging de S09 ;
- **D-20** décidée le 15/12/2026 : données dérivées publiées sous ODbL, avec mention des producteurs ;
- **D-21** décidée le 15/12/2026 : organismes nationaux sans laboratoire en `review_queue` avec motif, comptés à part, proportions et choix de méthode restitués dans le tableau de bord et le PPT ;
- **D-22** décidée le 15/12/2026 : complément CORDIS (titres, dates) appliqué au staging PCRI ;
- **D-09** décidée le 15/12/2026 : application publique (partagée avec la DGSA) à l'adresse https://projets-recherche-finances.vercel.app.

Ensuite : D-02 et D-09, puis M3 (vue par périmètre, recherche plein texte M3.7, filtre de période M3.8).

## 4. Test d'acceptation : « projets de recherche liés au handicap » (D-17, décidée le 14/12/2026)

- Besoin réel : la liste des projets de recherche liés au handicap pour l'Université Paris-Saclay (DGSA). Il répond à l'axe 4, action 1 du schéma directeur handicap 2025-2030 : recenser chaque année les recherches du domaine ([S58](docs/sources.md#s58)).
- Déjà produit hors de ce projet : le recensement des **publications et thèses** 2022-2026 du 25/11/2026 (présenté le 10/12/2026), interne et non versé. Il ne couvre pas les **projets financés** : c'est l'apport de ce projet.
- Définition commune : [`config/requetes/handicap.yaml`](config/requetes/handicap.yaml), reprise à l'identique de ce recensement (sept blocs, termes du titre et des mots-clés, expressions du résumé, confiance faible si seul le résumé correspond). Son empreinte est figée par [`pipeline/tests/test_requetes.py`](pipeline/tests/test_requetes.py) : toute modification passe par une décision journalisée.
- Mesures : couverture du thème dans chaque rapport (M2.7 pour le lot 1, M5.2 pour les lots 2 et 3), topic vérifiable en M6.4, recherche plein texte et export en M3.7, même liste dans l'interface conversationnelle avec export PPT en M8.

## 5. Règles

Relire la section 0 de [`todo-list.md`](todo-list.md) avant chaque session (un seul jalon actif, parking lot, aucune source hors lots, budget nul, pas de rattachement deviné, Done = vérifié, une tâche par session, les questions ouvertes ne se tranchent pas en codant), puis [`CLAUDE.md`](CLAUDE.md).

Garde-fous **en place** :

- `pytest` et `ruff` passent avant tout commit ; la CI GitHub ([`ci.yml`](.github/workflows/ci.yml)) est verte ;
- une entrée de journal par commit (`python scripts/new_journal_entry.py "titre"`, pied `Journal: NNNN`) ; travail sur `main`, sans branche ni `--force` ;
- toute modification de [`db/schema.sql`](db/schema.sql) passe par une migration sur une branche Neon temporaire, vérifiée, puis reportée sur `production` ; pas de point-virgule dans les commentaires SQL ;
- tout chargement en base est contrôlé par une empreinte MD5 calculée en base et dans le code (tri `collate "C"`) ;
- les clés de dédoublonnage sont couvertes par [`pipeline/tests/test_keys.py`](pipeline/tests/test_keys.py) : ne jamais les modifier sans test de non-régression.

Garde-fous **à construire** (ne pas les supposer actifs) :

- une commande unique qui reconstruit la base depuis zéro (DoD de M2) ;
- la comparaison des volumes d'une exécution à l'autre via `ingestion_run`, avec alerte (M4.2, M4.3) ;
- un jeu de test figé pour le dédoublonnage (M2.5).

Données et secrets :

- **le dépôt est public** : ne jamais y recopier les tables privées lues depuis un clone local (S56, S57), ni des statuts internes ou des noms de personnes ; les données brutes vont sur le stockage objet (D-13), pas dans git ;
- aucune chaîne de connexion affichée ; `.env.local` est un placeholder vide ; les secrets GitHub `DATABASE_URL_UNPOOLED` et `DATABASE_URL` sont en place (contrôle réussi le 15/12/2026).

## 6. Environnement de travail

- **Base** : projet Neon `fr-research-funding-db`, branche `production`, PostgreSQL 18 (Francfort). Dans une session cloud, `neon login` est impossible (pas de navigateur) : passer par le connecteur MCP Neon (`run_sql`, `run_sql_transaction`, `prepare_database_migration` puis `complete_database_migration`).
- **Vercel** : projet `research-projects-funding-topicsearch`, adresse publique https://projets-recherche-finances.vercel.app (D-09) ; application Next.js (dossier racine `app`, [README](app/README.md)) ; vérifier après chaque push que le déploiement est `READY`.
- **Lecture de la base par l'application** : variable Vercel `DATABASE_URL_LECTURE` (rôle `rpf_app_lecture`, `SELECT` sur les vues `app_*` seulement, [migration 0002](db/migrations/0002_m31_vues_application.sql)). Ne jamais créer ce genre de rôle dans la console Neon : il hériterait de `neon_superuser`, que le propriétaire de la base ne peut pas retirer.
- **Base Postgres locale de test** : PostgreSQL 16 de l'environnement (`pg_ctlcluster 16 main start`), base `rpf_test` créée depuis [`db/schema.sql`](db/schema.sql) et les migrations ; les tests du pipeline la lisent par `TEST_DATABASE_URL`, l'application par `DATABASE_URL_LECTURE` (`npx next build && npx next start`). Jamais de copie des données de production : un jeu fictif suffit.
- **Référentiel de périmètre** : `rpf referentiel perimetre` lit la table S56 depuis un clone local du dépôt privé OpenAlex-PartenairePrive (lecture seule, ne jamais le modifier) et le complément RNSR versionné ([`config/referentiels/`](config/referentiels/)).
- **Réseau** : si un domaine manque ou coupe, le signaler au porteur et demander l'accès ; ne pas contourner. Le 15/12/2026, data.anr.fr et static.data.gouv.fr coupent à travers le proxy de la session cloud (`ws_closed_mid_exchange`) : ce qui les demande passe par GitHub Actions (action `libelles-s61` du workflow d'ingestion pour S61).

## 7. Décisions ouvertes

| ID | Objet | Bloque |
|---|---|---|
| D-10 | Licence du code (données : ODbL, D-20) | Publication |

Décidées le 14/12/2026 : D-07 (Open WebUI, Ollama, Ministral 3 14B par défaut, hébergement à confirmer avec la DSI), D-08 (modèle [`app/templates/modele_paris-saclay.pptx`](app/templates/modele_paris-saclay.pptx)), D-15 (Île-de-France seule jusqu'à M9), D-16 (manque privé documenté puis chiffré), D-17 (cas handicap), D-05 (depuis 2010 pour l'ANR, 2014 pour l'UE ; réglette et calendrier), D-18 (sources des opérateurs France 2030 au lot 3) ; le 15/12/2026 : D-19 (complément AAPG de data.anr.fr), D-20 (données dérivées sous ODbL), D-21 (organismes nationaux), D-22 (complément CORDIS), D-09 (application publique), D-02 (usage non commercial, plan Hobby), D-23 (M3 en parallèle de M2), D-24 (projets européens avec un participant en France ; base complète plus tard, [`docs/chargement-complet.md`](docs/chargement-complet.md)), D-25, D-26, et pour le tableau de bord D-03 (projets en tête, participations à côté), D-04 (aide reçue par le périmètre et sa couverture), D-11 (nomenclatures des financeurs), D-27 (périmètre à 14 : grand établissement, centres du site à part), D-28 (Open WebUI séparé, D-07 confirmée), D-29 (libellés des dispositifs : S61, règle AAPG, table sourcée), D-30 (recherche plein texte native améliorée, pas d'Elasticsearch). Détail et propositions par défaut : section 2 de [`todo-list.md`](todo-list.md). Ne jamais les trancher à la place du porteur.

## 8. Commandes

```bash
cd pipeline && pip install -e ".[dev]" && pytest && ruff check .
rpf sources --lot lot-1
rpf db check                     # connexion directe, sans afficher la chaîne (nécessite DATABASE_URL)
rpf referentiel perimetre --source <clone OpenAlex-PartenairePrive>/data/export/cdp/laboratoires.csv
rpf referentiel financeurs        # script SQL de la table funder et empreinte attendue
rpf referentiel institutions      # script SQL des institutions UPSACLAY et empreinte attendue
rpf referentiel dispositifs       # script SQL des dispositifs (--construire pour les reconstruire depuis ANR_01, ANR_02, CORDIS)
rpf ingest --source S01 --structures <csv rnsr>   # scanR (en GitHub Actions : périmètre lu en base)
rpf referentiel alias --ror <json>  # table d'alias (D-26) ; sans --ror, lecture de l'API ROR
rpf link                          # rattachement des participations et file de revue (M2.6)
rpf db refresh                    # vue de recherche de l'application (D-30), après rpf link
rpf referentiel libelles [--telecharger]  # libellés des dispositifs (D-29), puis rpf referentiel dispositifs
cd app && npm test && npx next build  # application : tests des filtres, construction (DATABASE_URL_LECTURE pour lire la base)
rpf dedup                         # doublons probables proposés en revue (M2.5)
rpf load --source S09              # chargement du staging en base (M2.4) ; rpf archive --sortie <dossier> (M2.8)
rpf ingest --source S28           # PCRI Horizon Europe (S29 H2020, S30 ERC, S31 MSCA), staging seul
rpf ingest --source S09           # téléchargement et staging, avec le complément AAPG S60, sans écriture en base (--depuis, --complement pour relire)
python scripts/render_sources_doc.py
python scripts/new_journal_entry.py "titre"
```

## 9. Carte du dépôt

[`config/`](config/) sources, périmètres, financeurs, référentiels · [`db/schema.sql`](db/schema.sql) · [`pipeline/`](pipeline/) package `rpf` · [`app/`](app/README.md) Next.js (à venir) · [`docs/`](docs/) méthodes (périmètres, dédoublonnage, sources) · [`journal/`](journal/) · [`todo-list.md`](todo-list.md) · [`CLAUDE.md`](CLAUDE.md).

## Prompt de session

> Lis d'abord `handoff.md`, puis la section 0 de `todo-list.md`, `CLAUDE.md` et les deux dernières entrées du journal. Le jalon actif est M2, avec M3 en parallèle depuis D-23 (application améliorée par itérations) ; ne commence pas M4 tant que les *Definition of Done* de M2 et M3 ne sont pas vérifiées. Les périmètres actuels sont validés provisoirement ; ne les modifie qu'au nouveau run complet avec le référentiel AppliLabo / CRISalid (M1.6). Aucune idée nouvelle ne sort du parking lot sans décision D-xx du porteur, et aucune D-xx ne se tranche à ma place : propose, puis attends. Jamais de rattachement deviné : tout cas non résolu va en `review_queue`. Avant tout commit : tests et lint passent, une entrée de journal est créée ; push sur `main` puis contrôle du déploiement Vercel. Le dépôt est public. Budget nul, modèles locaux seulement. Tâche de cette session : [M2.2 connecteurs ANR / M2.3 PCRI / …].

## Prompt de relance entre jalons

> Le jalon M(n) est terminé : montre la *Definition of Done* cochée, les tests et l'entrée de journal. Ouvre le jalon M(n+1) seulement ; rappelle sa DoD et ses décisions bloquantes, liste ce que tu ne feras pas, et mets à jour `handoff.md`.
