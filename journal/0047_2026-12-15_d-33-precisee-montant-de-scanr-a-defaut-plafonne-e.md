# 0047 · 2026-12-15 · D-33 précisée : montant de scanR à défaut, plafonné, et source affichée

- **Jalon / tâches** : M2.6, M2.7, M3 (chiffres clés, fiche, page Méthode), M7.2 (exigence ajoutée)
- **Commit** : « D-33 précisée : montant de scanR à défaut, plafonné, et source affichée » (Journal: 0047)

## Contexte

Après le premier calcul des fusions ([journal 0046](0046_2026-12-15_d-33-fusion-exacte-des-participations-repetees-d-3.md), action `rattachement`, 815 participations fusionnées), l'aide reçue par le périmètre est passée de 1 631 M€ à 1 136 M€. La baisse attendue était d'environ 125 M€ de doubles comptes.

Cause de l'écart : 532 participations à des projets PIA / France 2030 de l'ANR. L'ANR (S10) ne publie pas l'aide par partenaire de ces projets, et le seul montant venait de scanR (369 M€). Appliquée à la lettre, la règle « montant de la source du financeur » l'avait retiré.

Contrôle :
- 529 de ces montants sur 532 sont inférieurs à l'aide totale du projet : ce sont bien des aides par partenaire ;
- exception : l'IDEX IPS (ANR-11-IDEX-0003), où scanR attribue 215 M€ à un partenaire pour une aide totale de 189 M€.

Le porteur a choisi le montant de scanR à défaut, plafonné à l'aide totale du projet, avec l'explication du choix et la source de la donnée sur les graphiques et dans le PPT.

## Réalisé

- [`fusion.py`](../pipeline/src/rpf/link/fusion.py), règle 5 : quand la participation gardée n'a pas de montant, elle reçoit celui de la participation fusionnée de meilleur rang de source (en pratique scanR), s'il ne dépasse pas l'aide totale du projet. Un montant plus élevé est écarté et compté.
- [Migration 0005](../db/migrations/0005_d33_montant_a_defaut.sql), reportée dans [`schema.sql`](../db/schema.sql) :
  - colonnes `complement_amount` et `complement_source` ;
  - `app_participation_perimetre` donne le montant publié, à défaut le complément, et le marque (`aide_a_defaut`) ;
  - `app_participation` donne la source du montant à défaut.

  Essai sur la branche temporaire `br-cold-hat-bglpz0vi`, avec une simulation du calcul : 6 201 participations, 4 856 projets, 1 290 M€ d'aide reçue dont 154 M€ de scanR (531 participations), aide connue pour 5 736 participations. **Appliquée sur `production` avec l'accord du porteur.**
- Tests : deux cas unitaires dans [`test_fusion.py`](../pipeline/tests/test_fusion.py), un cas sur base dans [`test_link.py`](../pipeline/tests/test_link.py) (montant repris sous le plafond, écarté au-dessus). 107 tests passent.
- Rapport de couverture : participations qui reprennent un montant de scanR, part du périmètre, montants écartés ([`rapport.py`](../pipeline/src/rpf/rapport.py)).
- Interface : note commune `NOTE_AIDE` ([`vue.ts`](../app/src/lib/vue.ts)) sur le choix et la source du montant.
  - Bulle de la carte « aide reçue » du tableau de bord et de la liste, avec la part venant de scanR dans la sélection.
  - Fiche projet : bulle sur la colonne « Aide reçue », mention « scanR » sous le montant concerné et dans le graphique, note de source du graphique.
  - Page Méthode : section « Participations et montants (D-33) ».
- Documentation : [`dedoublonnage.md`](../docs/dedoublonnage.md#4-participations), [`perimetres.md`](../docs/perimetres.md), [`todo-list.md`](../todo-list.md). M7.2 demande désormais, sur la diapositive de méthode, le choix du montant et la part venant de scanR.

## Décisions

- **D-33 précisée le 15/12/2026** par le porteur : montant du financeur, à défaut celui de scanR plafonné à l'aide totale du projet, avec le choix et la source affichés (graphiques, PPT).
- Application en production de la migration 0005, relance du rattachement et du rapport de couverture approuvées.

## Sources consultées

- Base `production` (mesures ci-dessus), sources [S01](../docs/sources.md#s01) et [S10](../docs/sources.md#s10).

## Points ouverts / suite

- Relancer l'action `rattachement`, puis `rapport-couverture` ; reporter les chiffres dans [`rapport-couverture-lot1.md`](../docs/rapport-couverture-lot1.md), [`perimetres.md`](../docs/perimetres.md) et la page Méthode.
- Montant écarté de l'IDEX IPS : à signaler à scanR ; la participation reste comptée, sans montant.
- 24 projets dont la somme des aides du périmètre dépasse l'aide totale (une tutelle et son laboratoire, deux organisations distinctes) : signalés sur la fiche ; règle éventuelle à proposer.
