# 0048 · 2026-12-15 · Correction du rapport de couverture (montant Decimal)

- **Jalon / tâches** : M2.7
- **Commit** : « Correction du rapport de couverture (montant Decimal) » (Journal: 0048)

## Contexte

L'action `rapport-couverture` lancée après le rattachement de la [précision D-33](0047_2026-12-15_d-33-precisee-montant-de-scanr-a-defaut-plafonne-e.md) a échoué (run 49614093078). La ligne « Montant à défaut » divisait par un nombre flottant un montant que la base renvoie en `Decimal`. Le test du rapport ne passait pas par ce cas : aucune participation n'y avait de montant à défaut.

## Réalisé

- [`rapport.py`](../pipeline/src/rpf/rapport.py) : conversion du montant avant la division.
- [`test_rapport.py`](../pipeline/tests/test_rapport.py) : la participation du test reçoit un montant à défaut, et le texte du rapport est vérifié (« dont 1 du périmètre pour 1 M€ »).
- 107 tests passent, Ruff sans erreur.

## Décisions

Aucune.

## Sources consultées

Aucune nouvelle.

## Points ouverts / suite

- Relancer `rapport-couverture`, puis reporter les chiffres après D-33 dans [`rapport-couverture-lot1.md`](../docs/rapport-couverture-lot1.md), [`perimetres.md`](../docs/perimetres.md) et la page Méthode.
