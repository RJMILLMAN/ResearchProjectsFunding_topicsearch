# 0054 · 2026-12-15 · D-32 : thèmes des projets, code et calibration

- **Jalon / tâches** : M3 (bloc « Thèmes des projets »), M6.3 avancée par D-32, M7.2 (retouches de l'export)
- **Commit** : « D-32 : thèmes des projets, code et calibration » (Journal: 0054)

## Contexte

D-32, décidée le 15/12/2026 : classer chaque projet dans la taxonomie OpenAlex selon la méthode de crisalid-taxi. Le porteur a choisi de commencer avec le modèle local `multilingual-e5-small`, puis de passer à `bge-m3` dans un second temps. Le 16/12/2026, il demande de construire les thèmes et de classer ceux de la sélection par nombre de projets.

## Réalisé

- **Méthode vérifiée à la source** : documentation de crisalid-taxi ([configuration](https://github.com/CRISalid-esr/crisalid-taxi/blob/main/docs/configuration.md), [pipeline](https://github.com/CRISalid-esr/crisalid-taxi/blob/main/docs/pipeline.md)).
  - Quatre niveaux de la taxonomie ; le texte d'un thème réunit nom, description, mots-clés et hiérarchie (`build_embedding_text`).
  - Plongements normalisés, similarité cosinus.
  - `SIMILARITY_THRESHOLD` 0,53 avec `bge-m3`, `MIN_INPUT_LENGTH` 25 caractères.
  - Le dépôt n'indique pas de licence : seule la méthode est reprise, aucun code.
- **Catalogue** ([`sources.yaml`](../config/sources.yaml), [`sources.md`](../docs/sources.md) régénéré) :
  - S63, taxonomie OpenAlex, lot 1 (promue par D-32 pour la seule taxonomie). Testée le 16/12/2026 : 4 516 thèmes. La réponse affiche un coût de 0,0001 $ par requête : 23 requêtes sans clé, dans l'accès gratuit, donc le budget nul est respecté.
  - S64, méthode crisalid-taxi, hors périmètre.
  - S65, modèle `intfloat/multilingual-e5-small`, licence MIT, hors périmètre.
- **Module [`topics.py`](../pipeline/src/rpf/topics.py)** :
  - téléchargement de la taxonomie (curseur, pages de 200) ;
  - texte des thèmes comme crisalid-taxi ;
  - texte des projets : titres français et anglais, mots-clés, résumé, au moins 25 caractères ;
  - plongements locaux avec les préfixes `query:` et `passage:` ;
  - cinq meilleurs candidats par projet, puis au plus trois thèmes au-dessus du seuil ; rien « au plus probable » sous le seuil ;
  - distribution des scores et échantillon de calibration en CSV ;
  - écriture en une transaction (taxonomie, puis remplacement des thèmes retenus).
- Paramètres dans [`config/themes.yaml`](../config/themes.yaml). Le seuil reste vide tant que la calibration n'est pas faite : l'écriture le refuse.
- Commande `rpf themes openalex [--seuil X] [--ecrire]`. Extra `themes` du pipeline.
- Workflow [`ingest.yml`](../.github/workflows/ingest.yml), avec Torch en version processeur seul :
  - action `themes-calibration` : sans écriture, l'échantillon va aussi dans le résumé de l'exécution ;
  - action `themes` : écriture, champ `seuil`.
- Tests [`test_topics.py`](../pipeline/tests/test_topics.py) : textes, choix au seuil, distribution, écriture et remplacement sur base. 113 tests passent, Ruff sans erreur.
- **[Migration 0007](../db/migrations/0007_d32_themes_des_projets.sql), pas encore appliquée** : hiérarchie dans `topic`, rang et version du modèle dans `project_topic`, vue `app_theme_projet` et son droit de lecture. Reportée dans [`schema.sql`](../db/schema.sql).
- **Export PowerPoint** :
  - diapositive des thématiques : titre court (« Comités de l'ANR : CE20 en tête ») et notes limitées à l'ANR et à la Commission européenne ;
  - anneau des financeurs sans étiquettes de pourcentage superposées, les parts restant dans le tableau voisin.

  Constat sur la production, export de 4 856 projets.

## Décisions

D-32 appliquée telle que décidée. Le seuil sera proposé au porteur après la calibration (échantillon à relire).

## Sources consultées

- [S63](../docs/sources.md#s63) : https://api.openalex.org/topics (testée le 16/12/2026).
- [S64](../docs/sources.md#s64) : https://github.com/CRISalid-esr/crisalid-taxi (documentation).
- [S65](../docs/sources.md#s65) : https://huggingface.co/intfloat/multilingual-e5-small.

## Points ouverts / suite

- Lancer `themes-calibration`, proposer un seuil au porteur, puis appliquer la migration 0007 et lancer `themes`.
- Bloc « Thèmes des projets » de l'application, onglet du classeur et diapositive du rapport, une fois les thèmes écrits.
