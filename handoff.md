# handoff.md : point d'entrée d'une nouvelle session

Instantané du 16/12/2026 (journal 0073). M4 est le jalon actif depuis la clôture de M2, avec M3 en parallèle (D-23, D-36). M7.2 et M8.2 ont été avancés à la demande du porteur, sans ouvrir leur jalon. Ce fichier résume et oriente ; en cas d'écart, [`todo-list.md`](todo-list.md) et le [journal](journal.md) font foi. À mettre à jour à chaque changement de jalon ou de fin de session.

## 1. Mission

Construire une base, mise à jour régulièrement, qui collecte, dédoublonne et rattache aux structures de recherche les projets financés (Europe, national, régions, financeurs publics et privés quand une source ouverte existe). L'exposer dans un tableau de bord Vercel : périmètres, financeurs, dispositifs, thématiques, thèmes, exports PNG, CSV, PowerPoint et Excel.

Une interface conversationnelle est prévue en M8. D-34 (16/12/2026) a déplacé les modèles vers ILaaS, la fédération de l'ESR ([S66](docs/sources.md#s66)) : un assistant intégré à l'application traduit déjà les questions en filtres, et Open WebUI sur ILaaS reste à héberger.

Vocation nationale (D-12) : chaque établissement définit son périmètre. L'Université Paris-Saclay (`UPSACLAY`) est le seul établissement visé jusqu'au jalon M9. Une charte par établissement existe déjà dans l'application (`app/src/charte/`).

## 2. Où en est-on

| Jalon | État |
|---|---|
| M0 Cadrage | ✅ |
| M1 Référentiels et modèle de données | ✅ clos le 14/12/2026. 275 nœuds, 258 laboratoires, 26 financeurs, 16 institutions, 588 dispositifs. M1.6 (réalignement sur le référentiel AppliLabo / CRISalid) reste ouverte, hors DoD |
| M2 Ingestion du lot 1 | ✅ **clos le 16/12/2026** (journal 0065, validé par le porteur). M2.1 à M2.9 faits ; [rapport de couverture](docs/rapport-couverture-lot1.md) (laboratoires pilotes C2N, LSCE, I2BC, MICALIS entre 96,8 % et 99,0 %). DoD vérifiée le 16/12/2026 : `rpf reconstruire` (D-35, journal 0064, [procédure](docs/reconstruction.md)) reconstruit la base depuis zéro, à l'identique de la production. Base au 16/12/2026 : 44 648 projets, 296 500 participations, 10 256 entrées en revue, dernière ingestion le 15/12/2026, 707 Mo sur 1 Go |
| **M3 Tableau de bord (en parallèle, D-23 puis D-36)** | En ligne sur https://projets-recherche-finances.vercel.app (D-09, public). **4 856 projets au grand établissement**, 5 396 avec les centres du site (D-27). Fait : vue d'ensemble, liste, fiche projet, page Dispositifs, recherche indexée (D-30), graphiques réglables avec export PNG et CSV (M3.5), thèmes OpenAlex (D-32, 3 833 projets classés), interface en Mantine et charte (M3.9, journal 0059). **Restent : M3.7** (requête « handicap » versionnée et exemple DGSA) **et M3.8** (réglette et calendrier) ; M3.2, M3.3, M3.4 et M3.6 sont en première version |
| M7 Export PowerPoint | M7.1 ✅ ; M7.2 en première version (journal 0053) : PowerPoint et Excel de la sélection, à faire valider par le porteur |
| M8 Interface conversationnelle | Avancé par D-34. M8.2 en première version : assistant ILaaS en ligne (journaux 0060 à 0062). Restent M8.1 (banc d'essai), M8.1 bis (serveur MCP) et M8.3 |
| **M4 Mise à jour régulière (actif, D-36)** | Ouvert le 16/12/2026. DoD : exécution planifiée qui tourne seule pendant 4 semaines, chaque exécution trace son `ingestion_run`, alerte en cas d'échec ; au plus tôt mi-janvier 2027. M4.0 (secrets) fait. **D-37 à D-40 décidées le 16/12/2026** (journal 0066) : hebdomadaire le lundi à 03:17 UTC ; notification de GitHub et arrêt avant le chargement au-delà de -5 % ou +20 % par source ou de 900 Mo ; toutes les archives gardées ; pas de thèmes dans l'exécution planifiée. **Calendrier actif depuis le 16/12/2026** (journal 0067, [procédure](docs/mise-a-jour.md)) : première exécution planifiée le lundi 21/12/2026 à 03:17 UTC ; M4.3 (contrôle des volumes) fait. Restent M4.2 et la vérification de M4.1 |
| M5, M6, M9 | Non commencés |

**Périmètres** : validés provisoirement le 14/12/2026. À réception du référentiel AppliLabo / CRISalid, M1.6 refait un run complet des chargements de référentiel et compare les empreintes. Écarts connus : 484 unités contre 258, unités propres UVSQ / UEVE exclues là-bas. Ne pas les corriger avant.

**Période couverte** (D-05) : depuis 2010 pour l'ANR, depuis 2014 pour l'Union européenne.

## 3. Ce qui a changé le 16/12/2026 (journaux 0051 à 0073)

- **Graphiques** (0051) : lisibles, avec titres descriptifs et message en sous-titre ; filtres propres à chaque graphique ; export PNG et CSV ; charte de l'Université.
- **Dispositifs** (0052) : page refaite, codes cliquables vers la page Projets. L'Appel à projets générique de 2014 est normalisé en `ANR:DGDS/AAPG2014` (819 projets).
- **Exports** (0053) : boîte d'export à droite du formulaire. `/export/pptx` produit un rapport de 8 diapositives, `/export/xlsx` un classeur de 11 onglets, dont Rapport, Méthodologie et Sources.
- **Thèmes OpenAlex** (0054 à 0058, D-32) :
  - méthode crisalid-taxi, modèle local `multilingual-e5-small` calculé dans GitHub Actions ;
  - seuil 0,845 choisi par le porteur, au plus 3 thèmes par projet ;
  - migration 0007 ; 9 597 liens ; graphiques « Thèmes » et « Champs », section de la fiche, onglet Excel, diapositive.
- **Mantine** (0059) : interface en Mantine 9.9.1 et charte par établissement, sans perte : textes, liens et bulles comparés avant et après.
- **ILaaS** (0060 à 0062, D-34) :
  - assistant en ligne (`mistral-small-4-119b`, 30 questions par jour) ;
  - migration 0008 (compteur `assistant_quota` et fonction `app_assistant_compter`, colonne `topic.label_fr`) ;
  - commandes `rpf llm modeles` et `rpf themes traduire` ;
  - laboratoires résolus par leur sigle après une erreur du modèle sur des codes RNSR (journal 0062).
- **Reconstruction** (0064, D-35) : `rpf reconstruire` refuse toute base non vide, crée le schéma et les droits ([`db/droits.sql`](db/droits.sql)), charge et contrôle les quatre référentiels, relit le lot 1 depuis une version GitHub (`--depuis-version`), puis doublons, rattachement, vues et rapport.
  - vérifiée sur une base locale depuis `brut-lot-1-49564767665` : identique à la production (empreintes des référentiels, des participations, de la provenance et de la revue ouverte ; 4 856 projets au grand établissement) ; aide européenne identique au centime ;
  - S56 lu en lecture seule dans le dépôt privé (fichier seul, par l'API), jamais copié dans ce dépôt.
- **D-41 en production** (0073) : périmètre iso (S67, variante A) avec liens de parenté (successeurs RNSR, sigles exacts) ; 4 884 projets GE, 229 laboratoires, facultés ; graphique des ensembles par niveau (GE, puis facultés si PE) ; MSCA réunies ; DoD de M3.7 vérifiée (84 projets handicap). Sauvegarde Neon `br-still-recipe-bghvj13w` avant écriture.
- **M3.7 en production, D-42, Programme Blanc** (0072) : migration 0009 et action `requetes` appliquées (93 lignes) ; PowerPoint avec ou sans montants ; ordre des vues du tableau de bord et deux vues de montants ; libellés d'axe repliés au lieu d'être tronqués ; filtres et réinitialisation sur la liste des projets et la table des partenaires ; BLANC et Blanc 2013 réunis sous « Programme Blanc » (libellé sourcé, production à l'empreinte attendue).
- **Retouches du tableau de bord** (0071) : visite guidée (Tour Mantine) à la place du mode d'emploi ; export sous l'assistant, collant ; formulaire pleine largeur ; détail de l'assistant dans un tiroir à droite et barre des questions restantes ; chiffres clés centrés ; « Réinitialiser » par graphique ; thématiques, thèmes et champs cliquables (paramètres `thematique`, `theme`, `champ`) ; section Méthode `#themes`.
- **Site et exports sans codes, M3.7 côté application** (0070) : plus aucun D-xx ni Sxx dans le site, l'Excel et le PowerPoint (test `sans-codes.test.ts`) ; sources nommées en clair sur la fiche projet ; couverture PowerPoint « Périmètre … sur la thématique … » ; filtre « Thème » livré mais masqué tant que la vue `app_requete_projet` n'existe pas (migration 0009 en attente d'accord, à faire avant le 21/12).
- **Page Sources** (0069) : financeurs couverts (2), partiels (3) et absents (21), autres financements absents, depuis `config/financeurs.yaml` ; plus aucun code D-xx ni Sxx sur cette page (demande du porteur).
- **M3.7, partie pipeline** (0068) : requêtes versionnées calculées par `rpf requetes appliquer` (migration 0009 préparée, vérifiée sur une branche temporaire : 85 projets, 31 en confiance haute) ; le calcul à la volée dans l'application prenait 38 s. **En attente du porteur : migration 0009 en production, action `requetes`, puis déploiement de la partie application (non commitée).**
- **Jalons** (0065, D-36) : M2 clos, clôture validée par le porteur ; M4 ouvert, M3 continue en parallèle. D-37 à D-40 décidées (0066).

## 4. Prochaines tâches

En attente du porteur :

1. **Écriture des libellés français des thèmes** : l'essai sur 120 thèmes (run 49781929109, `mistral-medium-latest`) a gardé 120 traductions sur 120, de bonne qualité. Lancer l'action `traduction` **seulement avec son accord** (écriture en production), puis vérifier la fiche, les graphiques et les exports (caches `vue-ensemble-v9`, `fiche-v7`).
2. **Validation de M7.2** (exports) par le porteur, puis reprise du gabarit `modele_paris-saclay.pptx` lui-même.
3. **Conditions d'usage d'Aristote** pour un site public et quota réel de la clé (parking lot).

Chemin critique du jalon actif (M4) :

4. **D-37 à D-40** : décidées (journal 0066). La planification n'est activée qu'avec le contrôle des volumes de D-38 en place.
5. **M4.1** : vérifier la première exécution planifiée (lundi 21/12/2026), puis cocher ; **M4.2** : comptes des enregistrements nouveaux, modifiés et retirés par exécution. Clôture de M4 après quatre semaines d'exécutions autonomes.

Chemin critique de M3, en parallèle :

6. **M3.7** : requête « handicap » versionnée ([`config/requetes/handicap.yaml`](config/requetes/handicap.yaml)) dans l'application, avec la question d'exemple DGSA (« périmètre à 14, 2022-2026 ») et l'export de la liste.
7. **M3.8** : réglette des années et calendrier des dates.

Suivis connus, à ne pas traiter sans demande :
- libellés D-29 encore bruts (BLANC, Blanc, JCJC, deux graphies MSCA) ;
- 24 projets dont l'aide du périmètre dépasse l'aide totale ;
- montant scanR de l'IPS à signaler ;
- seconde phase de D-32 avec `bge-m3`, servi par ILaaS (à proposer, parking lot) ;
- `npm audit` : image-size, unzipper et glob, par pptxgenjs et exceljs, sans exposition (journal 0053).

## 5. Test d'acceptation : « projets de recherche liés au handicap » (D-17)

- **Besoin** : la liste des projets de recherche liés au handicap pour l'Université Paris-Saclay (DGSA), pour l'axe 4, action 1 du schéma directeur handicap 2025-2030 ([S58](docs/sources.md#s58)).
- **Déjà produit hors de ce projet** : le recensement des publications et thèses 2022-2026 (25/11/2026), interne. Les projets financés sont l'apport de ce projet.
- **Définition commune** : [`config/requetes/handicap.yaml`](config/requetes/handicap.yaml), empreinte figée par [`pipeline/tests/test_requetes.py`](pipeline/tests/test_requetes.py). Toute modification passe par une décision journalisée.
- **Mesures** : rapport M2.7 (85 projets au périmètre, dont 31 en confiance haute), M3.7 (recherche et export), M6.4 (topic vérifiable), M8 (même liste dans l'interface, export PPT).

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
- toute modification de [`db/schema.sql`](db/schema.sql) passe par une migration (`db/migrations/`, dernière : 0008) sur une branche Neon temporaire, vérifiée, puis reportée sur `production` ; pas de point-virgule dans les commentaires SQL ;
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

Données publiques : **le dépôt est public**. Ne jamais y recopier les tables privées (S56, S57), des statuts internes ou des noms de personnes. Les données brutes vont dans des versions GitHub (D-13), pas dans git.

## 7. Environnement de travail

- **Base** : Neon, projet `morning-mud-77939119`, branche `production` (`br-wandering-cake-bgj6kx7p`), PostgreSQL 18, environ 707 Mo sur 1 Go. Dans une session cloud, passer par le connecteur MCP Neon : `run_sql`, `prepare_database_migration` puis `complete_database_migration` (avec accord).
- **Lecture par l'application** :
  - variable Vercel `DATABASE_URL_LECTURE`, rôle `rpf_app_lecture` (`default_transaction_read_only`, 15 s), qui hérite de `rpf_lecture_vues` (`SELECT` sur les vues `app_*`, exécution de `app_assistant_compter`) ;
  - ne jamais créer un tel rôle dans la console Neon : il hériterait de `neon_superuser`.
- **Vercel** :
  - projet `prj_JOoNOxTpZST7NAlwjHAQNWo4XjZH` (équipe `rjmillman`), dossier racine `app`, Next.js 16, Mantine 9.9.1 ;
  - variables : `DATABASE_URL_LECTURE`, `ILAAS_API_KEY`, et en option `ILAAS_MODELE`, `ASSISTANT_QUOTA_JOUR`, `ILAAS_URL` ([`.env.example`](.env.example)) ;
  - après chaque push, contrôler que le statut Vercel du commit est `success`, puis les pages publiques ;
  - caches `unstable_cache` d'une heure : changer la clé (`options-v4`, `vue-ensemble-v9`, `liste-v5`, `fiche-v7`, `dispositifs-v1`) quand une requête change.
- **GitHub Actions** ([`ingest.yml`](.github/workflows/ingest.yml), lancement manuel) :
  - actions disponibles : `controle-connexion`, `ingestion`, `libelles-s61`, `successions-rnsr`, `rattachement`, `rapport-couverture`, `themes-calibration`, `themes`, `llm-modeles`, `traduction-essai`, `traduction` ;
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
  - jamais de copie des données de production.
- **Réseau bloqué depuis la session** : data.anr.fr, static.data.gouv.fr, data.enseignementsup-recherche.gouv.fr, Hugging Face, Cirrus (privé). Ce qui les demande passe par GitHub Actions. api.openalex.org et llm.aristote.education répondent.

## 8. Décisions

Ouverte : **D-10** (licence du code ; données sous ODbL, D-20).

Décidées, détail et dates en section 2 de [`todo-list.md`](todo-list.md) : D-01 à D-09, D-11 à D-36. D-37 à D-40 (M4) décidées le 16/12/2026. Les plus récentes :
- **D-29** : libellés des dispositifs ;
- **D-30** : recherche plein texte native ;
- **D-31** : successions RNSR ;
- **D-32** : thèmes OpenAlex, seuil 0,845 ;
- **D-33** : fusion exacte des participations répétées, montant scanR à défaut plafonné ;
- **D-34** : ILaaS pour l'assistant, Open WebUI et le pipeline, usage limité à un utilisateur ; elle révise D-07 et D-28 ;
- **D-35** : commande de reconstruction sur base vide seulement, thèmes et traductions hors de la commande, S56 lu en lecture seule, action GitHub `reconstruction` renvoyée à plus tard ;
- **D-36** : M2 clos, M4 ouvert, M3 continue en parallèle (seconde exception à la règle 1) ;
- **D-37 à D-40** : exécution hebdomadaire (lundi 03:17 UTC), alerte de GitHub et seuils de volume avant chargement, archives toutes gardées, thèmes hors planification.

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
rpf referentiel perimetre|financeurs|institutions|dispositifs|libelles|successions|alias
rpf themes openalex [--seuil X] [--ecrire]     # D-32 (dans GitHub Actions)
rpf llm modeles                       # D-34, modèles de la clé ILaaS
rpf themes traduire [--modele M] [--limite N] [--ecrire]   # D-34
cd app && npm test && npx tsc --noEmit && npx next build && npx next start -p 3100
python scripts/render_sources_doc.py  # après toute modification de config/sources.yaml (66 sources)
python scripts/build_app_data.py      # après une modification des référentiels
python scripts/new_journal_entry.py "titre"
```

## 10. Carte du dépôt

[`config/`](config/) sources, périmètres, financeurs, référentiels, thèmes · [`db/schema.sql`](db/schema.sql) et [`db/migrations/`](db/migrations/) · [`pipeline/`](pipeline/) package `rpf` (dont `topics.py`, `llm.py`, `traduction.py`) · [`app/`](app/README.md) Next.js et Mantine (charte, assistant, exports) · [`docs/`](docs/) méthodes ([tableau de bord](docs/tableau-de-bord.md), [interface conversationnelle](docs/interface-conversationnelle.md), périmètres, dédoublonnage, sources) · [`journal/`](journal/) · [`todo-list.md`](todo-list.md) · [`CLAUDE.md`](CLAUDE.md).

## Prompt de session

> Lis d'abord `handoff.md`, puis la section 0 de `todo-list.md`, `CLAUDE.md` et les trois dernières entrées du journal.
>
> Le jalon actif est M4, avec M3 en parallèle (D-23, D-36). M7.2 et M8.2 ont été avancés à ma demande, sans ouvrir leur jalon. La planification (D-37 à D-40) n'est activée qu'avec le contrôle des volumes de D-38. Ne commence ni M5 ni aucune autre tâche hors jalon sans mon accord : une idée nouvelle va au parking lot.
>
> Règles :
> - aucune D-xx ne se tranche à ma place : propose, puis attends ;
> - jamais de rattachement deviné ;
> - aucune donnée personnelle ;
> - budget nul, ILaaS seul admis (D-34) ;
> - jamais de chaîne de connexion ni de clé affichée ;
> - migrations sur une branche Neon temporaire, sans point-virgule dans les commentaires SQL ;
> - chaque écriture ou migration en production attend mon accord ;
> - une entrée de journal par commit, push sur `main` sans `--force`, puis contrôle du déploiement Vercel et des pages publiques ;
> - signale tout domaine réseau bloqué au lieu de le contourner.
>
> Le dépôt est public.
>
> Tâche de cette session : [à préciser].

## Prompt de relance entre jalons

> Le jalon M(n) est terminé : montre la *Definition of Done* cochée, les tests et l'entrée de journal. Ouvre le jalon M(n+1) seulement ; rappelle sa DoD et ses décisions bloquantes, liste ce que tu ne feras pas, et mets à jour `handoff.md`.
