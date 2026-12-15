# 0049 · 2026-12-15 · D-33 : méthode la plus forte du groupe fusionné, rapport de couverture refait

- **Jalon / tâches** : M2.7, M3 (page Méthode, encadré « Choix de méthode »)
- **Commit** : « D-33 : méthode la plus forte du groupe fusionné, rapport de couverture refait » (Journal: 0049)

## Contexte

Le rapport de couverture relancé après la [correction 0048](0048_2026-12-15_correction-du-rapport-de-couverture-montant-decima.md) (run 49614800098) a montré un effet de bord de D-33 : les projets « tenus par un alias seul » (D-26) passaient de 171 (3,5 %) à 546 (11,2 %).

Cause : quand la ligne du financeur est rattachée par un alias (« Université Paris-Saclay ») et la ligne scanR du même projet par un identifiant exact (Paysage, RNSR), toutes deux à la même organisation, la fusion garde la ligne du financeur pour le rôle et le montant. Sa méthode faible masquait alors la preuve forte venue de scanR.

## Réalisé

- [Migration 0006](../db/migrations/0006_d33_methode_du_groupe.sql), reportée dans [`schema.sql`](../db/schema.sql) : `app_participation_perimetre` donne la méthode la plus forte du groupe fusionné (manuel, RNSR, succession, SIREN, PIC, ROR, Paysage, alias). Rôle, montant et nombre de projets sont inchangés.
  - Essai sur la branche temporaire `br-weathered-flower-bgopqw68` : 171 projets par alias seul, 109 par l'UVSQ ou Évry seules, 314 par succession, 4 856 projets ; requête de la vue en 45 ms.
  - **Appliquée sur `production` avec l'accord du porteur.**
- Rapport de couverture relancé (run 49615482429), versionné dans [`rapport-couverture-lot1.md`](../docs/rapport-couverture-lot1.md) :
  - 4 856 projets, 6 201 participations, 815 participations répétées fusionnées ;
  - aide connue pour 92,5 % des participations ;
  - 531 montants repris de scanR (154 M€), 1 montant écarté ;
  - 171 projets par alias seul ;
  - laboratoires pilotes inchangés (C2N 96,8 %, LSCE 99,0 %, I2BC 97,1 %, MICALIS 98,1 %).
- Chiffres reportés dans [`perimetres.md`](../docs/perimetres.md) (chiffres à restituer, mesures antérieures) et dans la page Méthode ([`methode/page.tsx`](../app/src/app/methode/page.tsx)) : participations comptées une fois, part de l'aide connue, reprise de scanR.

## Décisions

Aucune nouvelle. Correctif de mise en œuvre de D-33, appliqué avec l'accord du porteur.

## Sources consultées

- Base `production` (mesures ci-dessus).

## Points ouverts / suite

- D-32 à construire : thèmes des projets (taxonomie OpenAlex, `multilingual-e5-small` dans GitHub Actions), bloc « Thèmes des projets ».
- 24 projets dont la somme des aides du périmètre dépasse l'aide totale (une tutelle et son laboratoire publiés séparément) : signalés sur la fiche ; règle éventuelle à proposer.
- Montant écarté de l'IDEX IPS (scanR) : à signaler à scanR.
