# CLAUDE.md

Instructions pour les agents (Claude Code et assimilés) qui travaillent dans ce dépôt.

## Projet en une phrase

Construire une base de données, mise à jour régulièrement, qui collecte et dédoublonne les projets de recherche financés à partir de sources ouvertes, et l'exposer dans un tableau de bord Vercel (périmètres, financeurs, dispositifs, thématiques, topics, exports PNG / PPT). Vocation nationale (D-12) : chaque établissement définit son périmètre ; l'Université Paris-Saclay est le premier établissement chargé et le seul visé jusqu'au jalon M9.

Porteur : Robin Millman, Direction de la Recherche et de la Valorisation, Université Paris-Saclay.

## À lire avant toute action

0. [`handoff.md`](handoff.md) : instantané de l'état, prochaine tâche, chemin critique, prompt de session.
1. [`todo-list.md`](todo-list.md) : jalon actif, décisions ouvertes, règles anti-dérive, parking lot.
2. [`journal.md`](journal.md) : dernières entrées (contexte des choix récents).
3. [`docs/sources.md`](docs/sources.md) : catalogue des sources avec leurs liens.

Si la demande en cours ne correspond à aucune tâche du jalon actif : le dire, proposer de l'inscrire au parking lot, ne pas la réaliser sans accord explicite.

## Règles de travail

- **Langue** : français pour la documentation, les messages de commit et le journal ; identifiants de code en anglais.
- **Périmètre** : respecter les règles de la section 0 de [`todo-list.md`](todo-list.md). Ne jamais trancher une décision `D-xx` à la place du porteur ; proposer, puis attendre.
- **Sources** : toute source citée (dans le code, la doc ou le journal) doit avoir une entrée dans [`config/sources.yaml`](config/sources.yaml) avec au moins une URL. Après modification : `python scripts/render_sources_doc.py`.
- **Liens** : chaque fichier ou source mentionné dans la documentation est un lien (relatif pour les fichiers du dépôt, URL complète pour l'externe).
- **Budget nul** : aucune API ou service payant (LLM compris). Modèles d'embeddings et KeyBERT en local.
- **Réseau** : si un domaine nécessaire est bloqué dans l'environnement d'exécution, le signaler au porteur et demander l'accès ; ne pas contourner (pas de miroir, pas de cache tiers). Exception décidée par le porteur : les captures de la Wayback Machine sont la source de S19 (lauréats France 2030, D-18), pas un contournement.
- **Données** : pas de données brutes dans l'historique git (`data/raw/`, `data/staging/` sont ignorés). Les fichiers sources bruts sont compressés et joints à une version (*release*) GitHub par l'ingestion (D-13, précisée le 15/12/2026 : stockage objet Neon écarté pour son coût) ; cible : stockage S3 des serveurs de l'Université. La base ne garde que l'empreinte et l'adresse (`repo://releases/...` ou `s3://`) de chaque enregistrement brut.
- **Ingestion** : elle tourne dans GitHub Actions ([`.github/workflows/ingest.yml`](.github/workflows/ingest.yml)), avec les secrets du dépôt créés par le porteur ; l'agent ne peut pas lire ni créer ces secrets. Le connecteur MCP Neon sert aux référentiels, aux contrôles et aux migrations, pas aux gros volumes.
- **Git** : travail directement sur `main`, sans branche de fonctionnalité (demande du porteur, 08/12/2026). Pas de `--force`.
- **Base** : toute modification de [`db/schema.sql`](db/schema.sql) est appliquée par migration sur une branche Neon temporaire (connecteur Neon), vérifiée, puis reportée sur `production`. Pas de point-virgule dans les commentaires SQL (l'outil de migration découpe le script sur ce caractère).
- **Rattachement** : une participation non résolue va dans `review_queue`. Jamais de rattachement « au plus probable ».
- **Dédoublonnage** : suivre [`docs/dedoublonnage.md`](docs/dedoublonnage.md). Toute fusion floue est proposée, jamais appliquée automatiquement.
- **Secrets** : uniquement via variables d'environnement (voir [`.env.example`](.env.example)). Jamais de `.env` commité. Ne jamais afficher une chaîne de connexion (dans un message, un log ou une sortie de commande) : passer par `rpf.db.redact`.

## Journal : une entrée par commit

Chaque commit qui modifie le dépôt ajoute **une entrée** dans [`journal/`](journal/) et une ligne dans l'index [`journal.md`](journal.md).

- Créer l'entrée : `python scripts/new_journal_entry.py "titre court"` (numérote, date, remplit le gabarit, met à jour l'index).
- Nom de fichier : `journal/NNNN_AAAA-MM-JJ_slug.md` (NNNN = numéro séquentiel sur 4 chiffres).
- Contenu : contexte, ce qui a été fait, décisions prises ou demandées (`D-xx`), sources consultées (avec liens), points ouverts, tâches de [`todo-list.md`](todo-list.md) touchées.
- Message de commit : première ligne en français, puis une ligne `Journal: NNNN` en pied.

## Commandes

```bash
# Pipeline (Python ≥ 3.11)
cd pipeline && pip install -e ".[dev]"
pytest                                   # tests
rpf sources --lot lot-1                  # liste les sources d'un lot
rpf ingest --source S09                  # téléchargement et staging d'une source (S01, S09, S10, S28 à S31), sans écriture en base
rpf db check                             # teste la connexion directe à Neon (sans afficher la chaîne)
rpf referentiel perimetre --source <clone OpenAlex-PartenairePrive>/data/export/cdp/laboratoires.csv   # SQL du périmètre UPSACLAY (S56, schéma des ensembles, utilisé par la reconstruction)
rpf referentiel tutelles --source <fichier de classement interne>   # périmètres par tutelles en production depuis le 17/12/2026 (révision de D-41) : script SQL d'une transaction, empreinte contrôlée
rpf referentiel financeurs               # SQL de la table funder (config/financeurs.yaml) et empreinte attendue
rpf referentiel institutions             # SQL des institutions UPSACLAY (config/referentiels/upsaclay_institutions.yaml)
rpf referentiel dispositifs              # SQL des dispositifs (config/referentiels/funding_instruments.csv) ; --construire depuis les sources
rpf reconstruire --perimetre-source <S56> --depuis-version <brut-lot-1-...>   # DoD de M2 (D-35) : base VIDE seulement, docs/reconstruction.md
rpf controle-volumes --source S09 S10 S28 S29 S30 S31 S01   # M4.3 (D-38) : volumes avant chargement, docs/mise-a-jour.md

# Base Neon (projet lié dans .neon, non versionné)
neon env pull                            # écrit DATABASE_URL / DATABASE_URL_UNPOOLED dans .env.local
# En session cloud (pas de navigateur, pas de neon login) : passer par le connecteur MCP Neon

# Documentation
python scripts/render_sources_doc.py     # régénère docs/sources.md
python scripts/new_journal_entry.py "titre"
```

## Carte du dépôt

| Chemin | Rôle |
|---|---|
| [`config/`](config/) | Catalogue des sources, périmètres par tutelles ([`perimetres_tutelles.yaml`](config/perimetres_tutelles.yaml)), financeurs, requêtes versionnées, référentiels (YAML) |
| [`docs/`](docs/) | Architecture, modèle de données, dédoublonnage, périmètres, catalogue rendu, inventaire xlsx |
| [`db/schema.sql`](db/schema.sql) | Schéma PostgreSQL 18 appliqué sur Neon (branche `production`) |
| [`pipeline/`](pipeline/) | Package Python `rpf` : connecteurs, normalisation, dédoublonnage, rattachement |
| [`app/`](app/README.md) | Application Next.js (Vercel) en Mantine : tableau de bord, exports PNG / PPT / XLSX ; charte de l'établissement dans `app/src/charte/` |
| [`scripts/`](scripts/) | Outils de maintenance du dépôt |
| [`journal/`](journal/) | Entrées de journal, une par commit |
| [`.github/workflows/`](.github/workflows/) | CI et ingestion planifiée |

## Outils MCP utiles

- **MCP data.gouv** : `search_datasets`, `list_dataset_resources`, `query_resource_data` (exploration ; enchaîner les appels un par un, des erreurs Bad Gateway surviennent en parallèle).
- **Alien MCP (OpenAIRE)** : `openaire_search_projects`, `openaire_search_organizations` (liens projet-organisation lacunaires, combiner ID, nom et ROR).
- **MCP OpenAlex** : `search_entities`, `search_works`, `group_works`.

Les MCP servent à l'exploration et au contrôle ; le pipeline de production appelle les API directement (reproductibilité).
