# 0016 · 2026-12-14 · M1.5 : dispositifs ANR et Horizon Europe amorcés

- **Jalon / tâches** : M1.5 cochée ; *Definition of Done* de M1 vérifiée ; D-18 proposée ; parking lot complété (voir [`../todo-list.md`](../todo-list.md))
- **Commit** : « M1.5 : dispositifs ANR et Horizon Europe amorcés » (`Journal: 0016`)

## Contexte

Dernière tâche de M1 : amorcer `funding_instrument` pour l'ANR et Horizon Europe, et y rattacher les alias de programme mis de côté en M1.3. Le porteur a aussi transmis la liste des sources des opérateurs France 2030 collectées par le projet [hackathon-assemble-nationnal-dataset](https://github.com/waxland/hackathon-assemble-nationnal-dataset/tree/main/scripts), et signalé que les lauréats France 2030 sont disponibles sur la Wayback Machine.

## Réalisé

- **Principe** : un dispositif par code présent dans la source, sans regroupement ni libellé inventé.
- **Sources lues** (fichiers bruts conservés hors dépôt) :
  - ANR_01 ([S09](../docs/sources.md#s09)), classeur des projets depuis 2010, mise à jour du 02/12/2026 (27 374 projets, SHA-256 `58d9933a…5983`) : colonne `Programme.Acronyme`, 356 codes. Aucune colonne d'instrument (PRC, JCJC, PRCE) ;
  - ANR_02 ([S10](../docs/sources.md#s10)), classeur des projets, mise à jour du 10/12/2026 (2 828 projets, SHA-256 `96da1fa4…46c0`) : colonne `Action.Titre.Francais`, 166 codes de quatre lettres, sans libellé ;
  - CORDIS Horizon Europe ([S27](../docs/sources.md#s27)), archive du 27/11/2026 déjà lue en M1.4 : `project.csv` (24 426 projets à base légale et type d'action lisibles sur 24 628) et `legalBasis.csv` (libellés officiels).
- **Référentiel versionné** : [`../config/referentiels/funding_instruments.csv`](../config/referentiels/funding_instruments.csv) (570 lignes, avec le nombre de projets et les années extrêmes de chaque code), reconstruit à l'identique par la commande (SHA-256 `5195528b…ffed` deux fois).
- **Arborescence** : programmes `ANR:DGDS`, `ANR:PIA`, `EC:HE`, `EC:H2020` ; codes ANR préfixés par leur programme (le code `EMCO` existe dans les deux fichiers) ; pour Horizon Europe, 15 parties de programme (bases légales) et 29 types d'action, chacun placé sous la partie dont relèvent tous ses projets, sinon sous `EC:HE`. Détail et limites : [`../docs/modele-donnees.md`](../docs/modele-donnees.md), section « Dispositifs ».
- **Alias de programme** : champ `dispositif` ajouté dans [`../config/financeurs.yaml`](../config/financeurs.yaml) pour 6 des 7 alias ; l'ERC toutes périodes reste sans dispositif (ambigu entre H2020 et Horizon Europe).
- **Code** : [`../pipeline/src/rpf/link/instruments.py`](../pipeline/src/rpf/link/instruments.py) (construction depuis les sources, validation, script compact en une instruction rejouable, empreinte), commande `rpf referentiel dispositifs [--construire]`, [`../pipeline/tests/test_instruments.py`](../pipeline/tests/test_instruments.py) (4 tests, dont les règles de construction sur des fichiers synthétiques). 59 tests au total, `ruff` sans remarque.
- **Base Neon `production`** : script exécuté deux fois dans une même transaction, puis contrôle : 570 lignes, empreinte `790942d87d43bafdb3497679efb5bc8f` identique en base et dans le code.

## Definition of Done de M1 (vérifiée le 14/12/2026)

| Critère | Constat |
|---|---|
| Schéma créé sur la base cible | Oui (M1.1) |
| `establishment` (UPSACLAY) | 1 ligne, reliée à `siren:130026024` |
| `perimeter_scale`, `perimeter_node` | 4 échelles, 275 nœuds |
| `organization` | 274 (258 laboratoires, 16 institutions) |
| `org_perimeter` | 624 rattachements |
| `funder` | 26 |
| Une requête renvoie les laboratoires de chaque nœud | Oui : 10 des 17 nœuds hors laboratoire ont des laboratoires ; les 7 autres sont vides par construction : les 5 facultés (M1.6, hors DoD) et les 2 nœuds de signature institutionnelle |

En complément, hors DoD : 570 dispositifs, 7 cas en revue (reportés à M1.6). La clôture formelle de M1 et l'entrée en M2 (qui demande D-05) restent au porteur.

## Décisions

- Aucune décision D-xx prise. **D-18 proposée** : sort des sources des opérateurs France 2030 transmises par le porteur (ADEME « Programmes d'État », jeux ANR IA et cofinancements, lauréats France 2030 par la Wayback Machine, i-Nov déjà en S17 ; démonstrateurs CDC et sites clés en main proposés hors périmètre) ; inscrite au parking lot.

## Sources consultées

- S09 : <https://static.data.gouv.fr/resources/anr-01-projets-anr-dos-et-dgds-detail-des-projets-et-des-partenaires/20261201-232313/anr-dgds-depuis-2010-projets-finances-20261202-projets.xlsx>
- S10 : <https://static.data.gouv.fr/resources/anr-02-projets-anr-dgpie-detail-des-projets-et-des-partenaires/eaed80ff-79e5-4eba-bf91-d93599f2032a/20261210-092922/anr-dgpie-depuis-2010-projets-finances-20261210-projets.xlsx>
- S27 : <https://cordis.europa.eu/data/cordis-HORIZONprojects-csv.zip>
- Liste des ressources ANR par le connecteur data.gouv ; l'API data.gouv appelée directement n'a pas répondu, le premier téléchargement ANR_01 a échoué puis a abouti au second essai.

## Points ouverts / suite

- Regroupement des codes ANR (éditions de l'AAPG, variantes d'écriture) : à décider avec l'affichage des dispositifs (M3.3, D-03).
- Instruments fins de l'ANR (PRC, JCJC...) absents des données ouvertes : à rechercher dans d'autres sources (scanR, OpenAIRE) en M2.
- Dispositifs H2020 et des autres financeurs : à l'ingestion de chaque source.
- Clore M1 et trancher D-05 pour entrer en M2.
