# 0081 · 2026-12-18 · PowerPoint : libellés alignés sur le seul graphique des thèmes

- **Jalon / tâches** : M7.2 (export PowerPoint), suite des journaux [0079](0079_2026-12-18_envoi-dgsa-corrections-du-site-et-des-exports.md) et [0080](0080_2026-12-18_powerpoint-libelles-alignes-blocs-centres.md)
- **Commit** : « PowerPoint : libellés alignés sur le seul graphique des thèmes », pied « Journal: 0081 »

## Contexte

Demande du porteur du 18/12/2026, après la relecture des exports : aligner les libellés du graphique « Thèmes les plus fréquents », **uniquement pour ce graphique**, et centrer verticalement le graphique des blocs thématiques. Le commit du journal 0080 appliquait l'alignement à tous les graphiques en barres horizontales du rapport.

## Réalisé

- [`export-pptx.ts`](../app/src/lib/export-pptx.ts), fonction `barres`, option `libellesGauche` :
  - par défaut, retour à l'axe des catégories natif de PowerPoint, avec le libellé replié sur deux lignes et la tolérance du journal 0079 ;
  - libellés en zones de texte alignées à gauche, avec la zone de tracé placée à la main, pour le seul graphique « Thèmes les plus fréquents ».
- Graphique des blocs thématiques : il reste centré verticalement (option `centrer` du journal 0080).
- Contrôle visuel sur un rapport d'essai, puis sur l'export du site public après le déploiement.

## Décisions

Aucune. Demande du porteur appliquée.

## Sources consultées

Aucune.

## Points ouverts / suite

Aucun pour l'envoi du 18/12/2026.
