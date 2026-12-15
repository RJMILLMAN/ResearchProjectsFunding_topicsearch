# Rapport de couverture du lot 1 (M2.7)

Calculé le 15/12/2026 sur la base `production`, par `rpf rapport couverture` ([`pipeline/src/rpf/rapport.py`](../pipeline/src/rpf/rapport.py)). Établissement : UPSACLAY. Chiffres reproductibles : relancer la commande (action `rapport-couverture` du workflow d'ingestion).

## 1. Sources du lot 1

Base : 44 648 projets, 296 500 participations.

| Source | Enregistrements bruts | Projets portés | Source retenue | Participations portées |
|---|---:|---:|---:|---:|
| [S01](sources.md#s01) | 4 306 | 4 306 | 160 | 29 027 |
| [S09](sources.md#s09) | 27 374 | 27 374 | 27 374 | 85 046 |
| [S10](sources.md#s10) | 2 795 | 2 795 | 2 795 | 16 906 |
| [S28](sources.md#s28) | 6 299 | 6 299 | 6 299 | 77 376 |
| [S29](sources.md#s29) | 8 020 | 8 020 | 8 020 | 97 556 |
| [S30](sources.md#s30) | 1 709 | 1 709 | 0 | 2 775 |
| [S31](sources.md#s31) | 3 513 | 3 513 | 0 | 27 367 |

Un projet porté par plusieurs sources n'est compté qu'une fois en base (dédoublonnage par clé native, [`dedoublonnage.md`](dedoublonnage.md)) ; 10 groupes de doublons probables restent en revue, jamais fusionnés.

## 2. Rattachement des participations

| Méthode | Participations |
|---|---:|
| `non rattachée` | 289 484 |
| `rnsr_exact` | 4 512 |
| `paysage_exact` | 1 082 |
| `alias_auto` | 865 |
| `rnsr_successeur` | 435 |
| `siren_exact` | 122 |

Fusion exacte (D-33) : 815 participations répètent, d'une source à l'autre, une participation du même projet et de la même organisation rattachée (scanR et le financeur, ou deux fichiers PCRI). Elles restent en base avec leurs sources mais ne sont comptées qu'une fois, avec le rôle et le montant de la source du financeur.

Montant à défaut (D-33 précisée) : 531 participations sans montant publié par le financeur (projets PIA / France 2030 de l'ANR) reprennent celui de scanR, dont 531 du périmètre pour 154 M€ ; 1 montants supérieurs à l'aide totale du projet sont écartés.

### Périmètre UPSACLAY

- **4 856 projets** distincts, **6 201 participations** du périmètre (D-03 : projets en tête, participations à côté ; 992 projets, soit 20,4 %, comptent plusieurs participations du périmètre).
- Aide reçue publiée pour 5 736 participations du périmètre sur 6 201 (92,5 %, D-04).
- Projets qui ne tiennent au périmètre que par un alias (D-26, à valider en V2) : 171 (3,5 %) ; que par l'UVSQ ou l'Université d'Évry sans laboratoire (D-25) : 109 (2,2 %) ; que par la succession d'un laboratoire fermé (D-31) : 314 (6,5 %).
- Centres d'organismes nationaux du site, comptés à part (D-27) : 540 projets de plus.

| Financeur | Projets | Participations |
|---|---:|---:|
| ANR | 4 115 | 5 195 |
| EC | 582 | 788 |
| IDF | 145 | 204 |
| INCA | 11 | 11 |
| ANSES | 3 | 3 |

| Méthode (périmètre) | Participations | Projets |
|---|---:|---:|
| `rnsr_exact` | 4 450 | 3 659 |
| `paysage_exact` | 891 | 704 |
| `rnsr_successeur` | 435 | 413 |
| `alias_auto` | 303 | 260 |
| `siren_exact` | 122 | 116 |

| En revue (non comptées) | Participations | Projets |
|---|---:|---:|
| `organisme_national_centre_du_site` | 889 | 741 |
| `organisme_national_sans_laboratoire` | 8 816 | 6 757 |

## 3. Contrôle croisé des laboratoires pilotes

Référence indépendante du rattachement : les participations dont le **nom publié** par la source désigne le laboratoire (nom officiel sans numéro d'unité, ou sigle, en mots entiers, sans accents). Taux = participations rattachées au laboratoire / (rattachées + désignées par leur nom sans être rattachées). Critère de la *Definition of Done* de M2 : au moins 90 %.

| Laboratoire | Projets | Participations rattachées | dont succession (D-31) | Nom publié | Nom sans rattachement | Taux | Critère |
|---|---:|---:|---:|---:|---:|---:|---|
| C2N (201622200R) | 308 | 335 | 92 | 229 | 11 | 96,8 % | atteint |
| LSCE (200611689J) | 199 | 204 | 0 | 176 | 2 | 99,0 % | atteint |
| I2BC (201521299R) | 278 | 300 | 28 | 229 | 9 | 97,1 % | atteint |
| MICALIS (201119643H) | 150 | 157 | 0 | 127 | 3 | 98,1 % | atteint |

Limite : un participant publié sous le nom de sa tutelle (CNRS, université), sans laboratoire, échappe à cette référence ; ces cas sont comptés à part (D-21).

## 4. Thème handicap (D-17)

Requête versionnée [`handicap.yaml`](../config/requetes/handicap.yaml), empreinte `89c64d39027e…`, appliquée aux titres et mots-clés (termes du titre) et aux résumés (expressions du résumé), mots entiers, insensible à la casse. Confiance haute : au moins un terme dans le titre ou les mots-clés ; faible : résumé seulement (environ 59 % de hors sujet dans l'échantillon validé du recensement des publications).

- Périmètre UPSACLAY : **85 projets** (31 en confiance haute, 54 en confiance faible) ; 43 sur la période 2022-2026 du recensement.
- Projets des centres du site, à part (D-27) : 8.

| Bloc | Cercle | Projets du périmètre | dont confiance haute |
|---|---|---:|---:|
| B1 Handicap et société | C1 | 13 | 5 |
| B2 Déficiences sensorielles | C1 | 5 | 1 |
| B3 Motricité | C1 | 27 | 14 |
| B4 TND et cognition | C1 | 34 | 11 |
| B5 Aides techniques et accessibilité | C1 | 3 | 0 |
| B6 Parasport | C1 | 0 | 0 |
| C2 Pathologies et réadaptation | C2 | 23 | 14 |

| Financeur | Projets du périmètre |
|---|---:|
| ANR | 72 |
| EC | 12 |
| IDF | 1 |

Les exclusions manuelles du recensement des publications (hors sujet validés, statut social seul, rééducation seule) ne sont pas formalisées : la liste reste à valider avant tout usage nominatif (M3.7).

## 5. Financeurs privés connus sans source ouverte (D-16)

| Financeur | Type | Données de projets ouvertes | Repérage possible |
|---|---|---|---|
| ANRT | Association | Non (liste nominative non publiée) | OpenAlex, theses.fr (lot 3, chiffrage en M5.2) |
| Fondation pour la Recherche Médicale (FRM) | Fondation | Non | OpenAlex (lot 3, chiffrage en M5.2) |
| Fondation ARC | Fondation | Non | OpenAlex (lot 3, chiffrage en M5.2) |
| Ligue contre le cancer | Association | Non | OpenAlex (lot 3, chiffrage en M5.2) |
| AFM-Téléthon | Association | Non | OpenAlex (lot 3, chiffrage en M5.2) |

