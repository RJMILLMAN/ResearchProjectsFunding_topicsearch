# 0038 · 2026-12-15 · D-29 libellés des dispositifs, D-30 recherche indexée

- **Jalon / tâches** : M2 (vérification du rejeu de l'ingestion) ; M2.7 (laboratoires pilotes fixés) ; M3.3 (libellés des dispositifs) ; M3.7 (recherche) ([`todo-list.md`](../todo-list.md))
- **Commit** : « D-29 libellés des dispositifs, D-30 recherche indexée, rejeu de l'ingestion vérifié », pied `Journal: 0038`

## Contexte

Le porteur a validé le tableau de bord et demandé la reprise de la feuille de route :
- vérification des jalons et des décisions ;
- achèvement de la récupération des données ;
- base Neon ;
- itération sur le front Vercel : titres, libellés, recherche de type Elasticsearch, ou autre si plus simple.

État des lieux mesuré sur Neon et proposé au porteur, qui a tranché le 15/12/2026.

## Réalisé

- **Rejeu de l'ingestion** (`lot-1`, exécution 49564767665, lancée par l'agent avec l'accord du porteur, réussie en 8 minutes). Les chiffres sont identiques à l'instantané pris avant :
  - 44 648 projets et 296 500 participations ;
  - 4 542 projets dans le périmètre, dont 177 qui ne tiennent qu'à un alias et 110 qui ne tiennent qu'à l'UVSQ ou à l'Université d'Évry ;
  - 6 582 participations rattachées ;
  - en revue, 8 819 participations d'organismes nationaux et 889 de centres du site ; 549 projets de centres du site à part ; 10 doublons probables.
  - La base passe de 678 à 666 Mo. Le rejeu de `rpf link` avec la table d'alias (journal 0034) est donc vérifié.
- **D-30, recherche** :
  - [migration 0003](../db/migrations/0003_d30_recherche_plein_texte.sql), essayée sur une branche temporaire puis appliquée sur `production` avec l'accord du porteur ;
  - extensions `unaccent` et `pg_trgm`, configurations `rpf_fr` et `rpf_en` (accents ignorés, racinisation) ;
  - vue matérialisée `app_recherche` (5 091 projets, 32 Mo), pondérée : acronyme et titres, puis mots-clés et classements, puis résumés ;
  - index GIN plein texte et trigrammes sur l'acronyme. Reportée dans [`db/schema.sql`](../db/schema.sql), sans le droit, qui dépend du rôle créé par la migration 0002.
  - `rpf db refresh` la rafraîchit, et une étape du workflow d'ingestion la lance après `rpf link`.
  - Dans l'application, la liste et l'export sont triés par pertinence quand une recherche est posée, et un mot seul d'au moins 4 caractères est aussi cherché dans les acronymes approchés.
  - Essais en base : « handicap » et « handicapés » trouvent les mêmes 25 projets ; « imagerie médicale » place le LabEx PRIMES en tête.
- **D-29, libellés des dispositifs** :
  - [`libelles.py`](../pipeline/src/rpf/link/libelles.py) et `rpf referentiel libelles` construisent [`libelles_dispositifs.csv`](../config/referentiels/libelles_dispositifs.csv) par trois méthodes : la règle « Appel à projets générique AAAA » (12 éditions), la table sourcée [`libelles_dispositifs_sources.yaml`](../config/referentiels/libelles_dispositifs_sources.yaml) (6 programmes : ASTRID, ASTRID Maturation, LabCom, MRSEI, T-ERC, TSIA, chacun cité dans un document de l'ANR), et le lexique S61 pour les codes PIA.
  - Le référentiel des connecteurs ([`funding_instruments.csv`](../config/referentiels/funding_instruments.csv)) garde les codes bruts : la résolution des dispositifs à l'ingestion n'en dépend pas, un test le vérifie. Les libellés ne sont appliqués qu'au script SQL de `rpf referentiel dispositifs`.
  - Production : les 18 libellés sont appliqués, avec l'accord du porteur. L'empreinte du référentiel en base (`d22fedcb3039ca0574a19135741d12bc`, 588 dispositifs) est égale à celle du script.
  - S61 promue au lot 1, comme complément de S10. L'action `libelles-s61` du workflow d'ingestion télécharge le lexique et affiche la table dans le journal de l'exécution, car data.anr.fr coupe à travers le proxy de la session cloud.
  - Le catalogue l'indique déjà : CAMP, SACL et six autres codes PIA sont absents de S61 et gardent leur code.
  - Dans l'application, le libellé est affiché avec le code brut en gris : répartitions, liste, fiche, barre de filtres et colonne `code_dispositif` de l'export CSV.
- Tests : [`test_libelles.py`](../pipeline/tests/test_libelles.py), 5 tests. La suite compte 89 tests avec la base locale, plus 7 tests pour l'application.

## Décisions

Décisions du porteur du 15/12/2026 :
- **D-29** : S61, règle AAPG et table sourcée, automatique en V1 et à valider en V2 ; code brut toujours affiché.
- **D-30** : recherche plein texte native de PostgreSQL améliorée. Elasticsearch est écarté (hébergement payant) ; `pg_search` (BM25), disponible sur Neon, n'est pas retenu.
- **M2.7** : laboratoires pilotes C2N, LSCE, I2BC et MICALIS.
- L'agent lance l'ingestion `lot-1` dans GitHub Actions pour vérifier le rejeu.

## Sources consultées

- ANR_01 sur data.gouv.fr, colonnes du fichier des projets : https://www.data.gouv.fr/datasets/anr-01-projets-anr-dos-et-dgds-detail-des-projets-et-des-partenaires (S09). Pas de libellé de programme ni de durée de projet.
- Documents de l'ANR cités dans [`libelles_dispositifs_sources.yaml`](../config/referentiels/libelles_dispositifs_sources.yaml) : https://anr.fr/fileadmin/documents/2025/ANR-PA-2026-Plan-Action.pdf, https://anr.fr/fileadmin/documents/2023/ANR-PA-2024-v2.pdf, https://anr.fr/fileadmin/aap/2026/selection/aap-astrid-2026-selection.pdf, https://anr.fr/fr/detail/call/tremplin-erc-starting-grant-t-erc-stg-2025/, https://anr.fr/fr/detail/call/appel-a-projets-thematiques-specifiques-en-intelligence-artificielle-tsia-2025/
- Lexique des actions France 2030 (S61) : https://data.anr.fr/pages/fr-30-liste-actions/

## Points ouverts / suite

- **Réseau** : data.anr.fr et static.data.gouv.fr coupent à travers le proxy de la session cloud (`ws_closed_mid_exchange`), ce qui est signalé au porteur. Les lectures passent par GitHub Actions.
- Libellés S61 : lancer l'action `libelles-s61`, relire la table, la versionner et l'appliquer en base.
- **Base** : 698 Mo sur 1 Go avec l'index de recherche. À surveiller avant les lots 2 et 3.
- Lacunes de source, sans correctif possible pour l'instant : l'ANR ne publie ni date de fin ni durée de projet ; le DIM Île-de-France ne donne ni dispositif ni dates (à voir : le champ `action` de scanR) ; 29 projets ANR de 2010-2011 n'ont pas de titre (l'acronyme les remplace).
- M2.7 : rapport de couverture, avec les laboratoires pilotes C2N, LSCE, I2BC et MICALIS.
