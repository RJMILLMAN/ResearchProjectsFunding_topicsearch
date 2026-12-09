# 0011 · 2026-12-09 · D-14 : unités UVSQ-Évry et structures sans tutelle

- **Jalon / tâches** : M1.2 (avancée, non close) ; décision D-14 complétée sur deux points (voir [`../todo-list.md`](../todo-list.md))
- **Commit** : « D-14 : unités UVSQ-Évry et structures sans tutelle » (`Journal: 0011`)

## Contexte

Réponses du porteur du 09/12/2026 sur deux catégories laissées ouvertes au [journal 0010](0010_2026-12-08_d-14-premieres-decisions-du-porteur-appliquees.md) :

1. les 23 unités propres dont la seule tutelle du périmètre est l'UVSQ ou l'Université d'Évry : rattachement au GE validé ;
2. les 28 structures sans tutelle du périmètre dans S56 : rattachement d'après les tutelles RNSR validé, choix à documenter précisément, et écarts à transmettre à l'équipe chargée des données CRISalid.

## Réalisé

- **Tutelles RNSR** : jeu des structures actives ([S48](../docs/sources.md#s48)) interrogé par RNSR le 09/12/2026, par petits lots (l'accès instable du 08/12 a tenu) ; 26 structures trouvées sur 28. QUACS et SRHI sont absentes du jeu actif : fermées au RNSR en 2025 et 2018 (jeu du répertoire).
- **Extrait versionné** : [`../config/referentiels/upsaclay_tutelles_rnsr_complement.csv`](../config/referentiels/upsaclay_tutelles_rnsr_complement.csv), 51 lignes (une par structure et par tutelle : sigle, nature, type `TUTE` ou `PART`, date de lecture). Données ouvertes, versionnables dans ce dépôt public.
- **Règles** ([`../pipeline/src/rpf/link/referentiel.py`](../pipeline/src/rpf/link/referentiel.py)) :
  - S56 prime ; le complément RNSR ne sert que si `tutelles_perimetre` est vide ;
  - seules les tutelles `TUTE` comptent : un partenaire (`PART`) ne rattache pas ;
  - correspondance des sigles RNSR vers les natures de S56 (EPE, université associée, établissement-composante, organisme) ; tout autre sigle (Gustave Roussy) est hors périmètre et ignoré ;
  - nouveau nœud `GE-UNITES-UVSQ-UEVE` (unités propres UVSQ / Évry sans organisme), distinct de `GE-UMR-UVSQ-UEVE` pour que les unités sans organisme restent visibles et que le choix puisse être revu sans toucher aux UMR ;
  - `GE-UNITES-PROPRES-ORGANISMES` couvre aussi les équipes internes d'organisme (SGLS, CEA) : la règle porte désormais sur « structure non mixte » plutôt que sur le seul type « Unité propre » ;
  - traçabilité : `assigned_by = 'S48:2026-12-09'` pour les nœuds GE issus du complément, le nœud LABO reste `S56:2026-11-25`.
- **Tests** : 16 tests sur le référentiel (41 au total), `ruff` sans remarque. Contrôle de non-régression : comparaison ancienne et nouvelle règle sur les 259 lignes de S56, aucun rattachement retiré, 49 ajoutés.
- **Base Neon `production`** (une transaction) : 1 nœud, 49 rattachements (23 `GE-UNITES-UVSQ-UEVE`, 22 `GE-COMPOSANTES-PE`, 4 `GE-UNITES-PROPRES-ORGANISMES`), 49 entrées de revue résolues (23 + 26), motif des 2 structures fermées précisé. État : 275 nœuds, 612 rattachements, 7 entrées ouvertes, 64 résolues.
- **Contrôle** : empreinte MD5 des 612 rattachements identique en base et dans le résultat attendu du code (`1aeef00be537ee1ef8c3e36e27332efd`). Un premier calcul divergeait : le code attribuait aussi le nœud LABO au RNSR ; corrigé pour que le nœud LABO reste rattaché à S56, conformément à la base.
- **Table pour l'équipe CRISalid** : une ligne par structure (28), avec présence et type dans CRISalid, tutelles et partenaires RNSR, constat, rattachement retenu ici et suggestion de correction, lien de vérification RNSR. Elle reprend des contenus du référentiel CRISalid interne : transmise hors dépôt, non versionnée.
- Documentation : [`../docs/perimetres.md`](../docs/perimetres.md) (section « Complément RNSR pour les structures sans tutelle », règles et tableau des cas), [`../config/perimetres.yaml`](../config/perimetres.yaml), [`../todo-list.md`](../todo-list.md).

## Constats transmis à l'équipe CRISalid

| Constat | Structures |
|---|---|
| Active au RNSR, absente de CRISalid | 16 (11 équipes-projets Inria, IDEP, IHU SEPSIS, MIMOSA, NEXTIO, SGLS) |
| Présente dans CRISalid sans participation de type tutelle | 10 (dont 3 fédérations sans aucun lien) |
| Type CRISalid différent du RNSR | 7 (UMR ou UAR dans CRISalid, unité propre au RNSR) |
| Sigle différent | 1 (SAAJ dans CRISalid, SAJ au RNSR) |
| Fermée au RNSR, encore présente dans CRISalid | 1 (SRHI) |
| Fermée au RNSR, absente de CRISalid | 1 (QUACS, pour information) |

## Décisions

- **D-14 (porteur, 09/12/2026)** : unités propres UVSQ / Évry rattachées au GE ; structures sans tutelle dans S56 rattachées d'après leurs tutelles RNSR. Choix de mise en œuvre proposés et appliqués : nœud dédié pour les unités UVSQ / Évry, tutelles `TUTE` seules, S56 prioritaire.
- **Restent ouverts** : source des facultés (table de correspondance en cours de vérification), 4 unités mixtes UVSQ / Évry à vérifier, 2 structures fermées, TREATMIND (RNSR à créer).

## Sources consultées

- S48 (RNSR, structures actives) : <https://data.enseignementsup-recherche.gouv.fr/api/explore/v2.1/catalog/datasets/fr-esr-structures-recherche-publiques-actives/records>
- S48 (RNSR, répertoire, état et fermeture) : <https://data.enseignementsup-recherche.gouv.fr/api/explore/v2.1/catalog/datasets/fr-esr-repertoire-national-structures-recherche/records>
- S56 : <https://github.com/RJMILLMAN/OpenAlex-PartenairePrive/blob/main/data/export/cdp/laboratoires.csv>
- S57 : <https://github.com/RJMILLMAN/OpenAlex-PartenairePrive/blob/main/data/referentiel/structures_crisalidin.csv>

## Points ouverts / suite

- Quand CRISalid, puis S56, porteront les tutelles corrigées, le complément deviendra sans objet : le retirer après un rechargement qui reproduit les mêmes rattachements.
- Le complément est un instantané du 09/12/2026 : à relire au RNSR à chaque mise à jour de S56.
