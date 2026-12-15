# 0046 · 2026-12-15 · D-33 fusion exacte des participations répétées, D-32 décidée

- **Jalon / tâches** : M2.5, M2.6, M2.7 (chiffres à refaire), M3 (fiche projet) ; D-32 et D-33 décidées
- **Commit** : « D-33 : fusion exacte des participations répétées d'une source à l'autre ; D-32 décidée » (Journal: 0046)

## Contexte

Le contrôle de la mise en ligne du journal 0045 a montré une fiche européenne (EC:101039361) qui affichait « le périmètre reçoit 200 % de l'aide ». Le Laboratoire Charles Fabry y figure deux fois avec le même montant : une ligne de la PCRI (S28, coordinateur) et une de scanR (S01, partenaire). Le chargement ne les réunit pas, car la clé publiée diffère (RNSR chez scanR, PIC ou nom chez le financeur) et le rôle aussi.

Mesure du 15/12/2026 sur `production`, périmètre UPSACLAY, groupes (projet, organisation) de plusieurs participations :

| Cas | ANR : groupes, aide en trop | UE : groupes, aide en trop |
|---|---|---|
| scanR et une source du financeur | 556, 4,2 M€ | 239, 102,0 M€ |
| Plusieurs fichiers PCRI | 1, 0 | 31, 5,5 M€ |
| Même source (partenaires distincts) | 94, gardés | 12, gardés |
| Autres mélanges | 7, 0 | 5, 13,2 M€ |

Soit environ 800 participations en trop sur 7 016 et environ 125 M€ comptés deux fois dans l'aide reçue (1 631 M€). Le nombre de projets n'est pas touché.

## Réalisé

- Règle [`fusion.py`](../pipeline/src/rpf/link/fusion.py), appelée par `rpf link` après le rattachement ([`participations.py`](../pipeline/src/rpf/link/participations.py)).
  - Regroupement par (projet, organisation rattachée).
  - Participation gardée : source du financeur avant scanR seul, montant publié, rang de source, coordinateur.
  - Fusion seulement si les sources sont disjointes : deux partenaires d'une même source restent distincts.
  - Calcul refait à chaque rattachement.
- Tests : [`test_fusion.py`](../pipeline/tests/test_fusion.py) (huit cas), et un cas sur base réelle dans [`test_link.py`](../pipeline/tests/test_link.py) (ligne PCRI et ligne scanR du même laboratoire : une fusion, idempotente). 99 tests passent, dont les tests sur base.
- [Migration 0004](../db/migrations/0004_d33_fusion_participations.sql), reportée dans [`schema.sql`](../db/schema.sql) :
  - colonne `participation.merged_into` et index ;
  - `app_participation_perimetre` et `app_participation` excluent les participations fusionnées ;
  - la fiche réunit les sources de la participation gardée et des participations fusionnées.

  Essai sur la branche temporaire `br-plain-cell-bgu8ua1a` : chiffres inchangés sans calcul (4 856 projets, 7 016 participations), droits de `rpf_lecture_vues` conservés, et un essai de fusion donne une seule ligne pour le Laboratoire Charles Fabry, avec les sources S01 et S28. **Appliquée sur `production` avec l'accord du porteur.**
- Rapport de couverture : nombre de participations fusionnées ([`rapport.py`](../pipeline/src/rpf/rapport.py)).
- Fiche projet : quand la somme des aides du périmètre dépasse encore l'aide totale (une tutelle et son laboratoire, deux organisations distinctes), la part n'est pas calculée et un avertissement l'explique.
- Documentation :
  - règle : [`dedoublonnage.md`](../docs/dedoublonnage.md#4-participations), [`perimetres.md`](../docs/perimetres.md), [`modele-donnees.md`](../docs/modele-donnees.md) ;
  - décisions : [`todo-list.md`](../todo-list.md), [`tableau-de-bord.md`](../docs/tableau-de-bord.md), [`handoff.md`](../handoff.md).

## Décisions

- **D-33 décidée le 15/12/2026** par le porteur : fusion exacte au rattachement (proposition retenue). Application en production, rattachement et rapport de couverture par GitHub Actions approuvés.
- **D-32 décidée le 15/12/2026** par le porteur : thèmes des projets selon la méthode de crisalid-taxi sur la taxonomie OpenAlex, avec `intfloat/multilingual-e5-small` maintenant et `bge-m3` (le modèle de CRISalid) dans un second temps.

## Sources consultées

- Base `production` (requêtes de mesure ci-dessus), sources [S01](../docs/sources.md#s01), [S09](../docs/sources.md#s09), [S10](../docs/sources.md#s10), [S28](../docs/sources.md#s28) à [S31](../docs/sources.md#s31).

## Points ouverts / suite

- Lancer l'action `rattachement` (calcul des fusions, rafraîchissement de `app_recherche`), puis `rapport-couverture` ; reporter les nouveaux chiffres dans le rapport, [`perimetres.md`](../docs/perimetres.md) et la page Méthode (entrée suivante du journal).
- Participations non rattachées répétées (deux lignes « CNRS » non résolues sur la fiche EC:101039361, par exemple) : non fusionnées, faute d'organisation ; sans effet sur les comptes du périmètre.
- D-32 à construire : taxonomie OpenAlex au lot 1, tables `topic` et `project_topic`, calcul dans GitHub Actions, bloc « Thèmes des projets ».
