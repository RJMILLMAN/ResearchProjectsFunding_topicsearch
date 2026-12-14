# handoff.md : point d'entrée d'une nouvelle session

Instantané du 14/12/2026 ([journal 0012](journal/0012_2026-12-14_handoff-et-validation-provisoire-des-perimetres.md), [journal 0013](journal/0013_2026-12-14_d-07-d-08-d-15-a-d-17-decisions-du-porteur-appliqu.md)). Il résume et oriente ; en cas d'écart, [`todo-list.md`](todo-list.md) et le [journal](journal.md) font foi. À mettre à jour à chaque changement de jalon.

## 1. Mission

Construire une base, mise à jour régulièrement, qui collecte, dédoublonne et rattache aux structures de recherche les projets financés (Europe, national, régions, financeurs publics et privés quand une source ouverte existe), et l'exposer dans un tableau de bord Vercel : périmètres, financeurs, dispositifs, thématiques, topics, exports PNG puis PPT. Une interface conversationnelle est prévue en fin de parcours (M8, après M7 : Open WebUI, modèle local via Ollama, serveur MCP en lecture seule, D-07).

Vocation nationale (D-12) : chaque établissement définit son périmètre ; l'Université Paris-Saclay (`UPSACLAY`) est le seul établissement visé jusqu'au jalon M9.

## 2. Où en est-on

| Jalon | État |
|---|---|
| M0 Cadrage | ✅ |
| **M1 Référentiels et modèle de données (actif)** | M1.1 ✅ schéma sur Neon `production` (16 tables, 3 vues). M1.2 ✅ périmètre UPSACLAY validé provisoirement le 14/12/2026 : 275 nœuds, 258 laboratoires, 612 rattachements, 7 cas en revue. M1.3 ✅ 26 financeurs canoniques et 7 alias de programme. M1.4 ✅ 16 institutions (SIREN, Paysage, ROR, PIC avec provenance). M1.5 ✅ 570 dispositifs ANR et Horizon Europe tirés des sources. *Definition of Done* vérifiée par requête le 14/12/2026 : clôture formelle de M1 à prononcer |
| M2 à M9 | Non commencés. Aucune donnée de projet ingérée |

Périmètre : **les périmètres institutionnels actuels sont considérés comme validés** (décision du porteur du 14/12/2026). Ils seront réalignés sur le référentiel des structures tenu par l'équipe AppliLabo / CRISalid dès sa réception (tâche M1.6), pour que le projet soit iso avec ce périmètre. Écarts déjà connus avec le recensement bibliométrique « handicap » du 10/12/2026 : 484 unités de référence contre 258 ici, unités propres UVSQ / UEVE exclues là-bas et incluses ici (décision du 09/12/2026). Le réalignement les tranchera ; ne pas les corriger avant.

## 3. Prochaine tâche et chemin critique

Prochaine étape : **clore M1** (DoD vérifiée, voir [journal 0016](journal/0016_2026-12-14_m1-5-dispositifs-anr-et-horizon-europe-amorces.md)) et **trancher D-05** (période couverte), condition d'entrée en M2 ; D-18 (sources des opérateurs France 2030) peut attendre M5.3 (une tâche par session et par commit), puis la vérification de la *Definition of Done* de M1.

Chemin critique vers une première liste de **projets financés** (le besoin « handicap » ci-dessous) :

1. clore M1 (DoD vérifiée le 14/12/2026) ;
2. trancher D-05 (période couverte), indispensable avant M2 ;
3. M2 : ingérer le lot 1 (scanR, ANR, PCRI), dédoublonner, rattacher, rapport de couverture ;
4. trancher D-02 et D-09, puis M3 : vue par périmètre et recherche plein texte (M3.7) avec la requête « handicap » versionnée.

Il n'existe pas de raccourci honnête : avant M2, la base ne contient aucun projet.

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
- aucune chaîne de connexion affichée ; `.env.local` est un placeholder vide ; les secrets GitHub sont à créer avant toute ingestion automatique (M4.0).

## 6. Environnement de travail

- **Base** : projet Neon `fr-research-funding-db`, branche `production`, PostgreSQL 18 (Francfort). Dans une session cloud, `neon login` est impossible (pas de navigateur) : passer par le connecteur MCP Neon (`run_sql`, `run_sql_transaction`, `prepare_database_migration` puis `complete_database_migration`).
- **Vercel** : projet `research-projects-funding-topicsearch`, page d'attente statique ([`app/placeholder/`](app/placeholder/index.html)) jusqu'à M3.1 ; vérifier après chaque push que le déploiement est `READY`.
- **Référentiel de périmètre** : `rpf referentiel perimetre` lit la table S56 depuis un clone local du dépôt privé OpenAlex-PartenairePrive (lecture seule, ne jamais le modifier) et le complément RNSR versionné ([`config/referentiels/`](config/referentiels/)).
- **Réseau** : si un domaine manque ou coupe, le signaler au porteur et demander l'accès ; ne pas contourner.

## 7. Décisions ouvertes

| ID | Objet | Bloque |
|---|---|---|
| D-05 | Période couverte | M2 |
| D-02 | Plan Vercel et usage institutionnel | M3 |
| D-03 | Unité de compte (projet ou participation) | M2.5, M3 |
| D-04 | Montants affichés | M3 |
| D-09 | Visibilité de l'application | M3 |
| D-11 | Nomenclatures thématiques | M3.4, M6 |
| D-10 | Licence | Publication |
| D-18 | Sources des opérateurs France 2030 (ADEME, ANR IA, lauréats via la Wayback Machine) | M5.3 |

Décidées le 14/12/2026 : D-07 (Open WebUI, Ollama, Ministral 3 14B par défaut, hébergement à confirmer avec la DSI), D-08 (modèle [`app/templates/modele_paris-saclay.pptx`](app/templates/modele_paris-saclay.pptx)), D-15 (Île-de-France seule jusqu'à M9), D-16 (manque privé documenté puis chiffré), D-17 (cas handicap). Détail et propositions par défaut : section 2 de [`todo-list.md`](todo-list.md). Ne jamais les trancher à la place du porteur.

## 8. Commandes

```bash
cd pipeline && pip install -e ".[dev]" && pytest && ruff check .
rpf sources --lot lot-1
rpf db check                     # connexion directe, sans afficher la chaîne (nécessite DATABASE_URL)
rpf referentiel perimetre --source <clone OpenAlex-PartenairePrive>/data/export/cdp/laboratoires.csv
rpf referentiel financeurs        # script SQL de la table funder et empreinte attendue
rpf referentiel institutions      # script SQL des institutions UPSACLAY et empreinte attendue
rpf referentiel dispositifs       # script SQL des dispositifs (--construire pour les reconstruire depuis ANR_01, ANR_02, CORDIS)
python scripts/render_sources_doc.py
python scripts/new_journal_entry.py "titre"
```

## 9. Carte du dépôt

[`config/`](config/) sources, périmètres, financeurs, référentiels · [`db/schema.sql`](db/schema.sql) · [`pipeline/`](pipeline/) package `rpf` · [`app/`](app/README.md) Next.js (à venir) · [`docs/`](docs/) méthodes (périmètres, dédoublonnage, sources) · [`journal/`](journal/) · [`todo-list.md`](todo-list.md) · [`CLAUDE.md`](CLAUDE.md).

## Prompt de session

> Lis d'abord `handoff.md`, puis la section 0 de `todo-list.md`, `CLAUDE.md` et les deux dernières entrées du journal. Le jalon actif est M1 ; ne commence pas M2 tant que sa *Definition of Done* n'est pas vérifiée. Les périmètres actuels sont validés provisoirement ; ne les modifie qu'au réalignement sur le référentiel AppliLabo / CRISalid (M1.6). Aucune idée nouvelle ne sort du parking lot sans décision D-xx du porteur, et aucune D-xx ne se tranche à ma place : propose, puis attends. Jamais de rattachement deviné : tout cas non résolu va en `review_queue`. Avant tout commit : tests et lint passent, une entrée de journal est créée ; push sur `main` puis contrôle du déploiement Vercel. Le dépôt est public. Budget nul, modèles locaux seulement. Tâche de cette session : [clôture de M1 / M2.1 … après D-05 / …].

## Prompt de relance entre jalons

> Le jalon M(n) est terminé : montre la *Definition of Done* cochée, les tests et l'entrée de journal. Ouvre le jalon M(n+1) seulement ; rappelle sa DoD et ses décisions bloquantes, liste ce que tu ne feras pas, et mets à jour `handoff.md`.
