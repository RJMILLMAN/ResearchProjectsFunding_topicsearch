# 0082 · 2026-12-18 · Excel : ordre des onglets

- **Jalon / tâches** : M7.2 (export Excel), suite du [journal 0079](0079_2026-12-18_envoi-dgsa-corrections-du-site-et-des-exports.md)
- **Commit** : « Excel : ordre des onglets », pied « Journal: 0082 »

## Contexte

Demande du porteur du 18/12/2026, avec un classeur de référence (export de la sélection handicap, onglets réordonnés à la main) : les exports Excel doivent suivre l'ordre de ce classeur.

## Réalisé

- [`export-xlsx.ts`](../app/src/lib/export-xlsx.ts) : ordre des onglets fixé (`ORDRE_ONGLETS`) :
  1. Rapport, Périmètres, Institutions, Laboratoires ;
  2. Années, Projets, Financeurs, Dispositifs, Familles par année, Thématiques, Thèmes OpenAlex ;
  3. Méthodologie, Sources.
- Les onglets sont toujours construits dans l'ordre des données ; l'ordre d'écriture passe par `orderNo` d'ExcelJS.
- La ligne « Onglets : … » de l'onglet Rapport suit cet ordre.
- Contrôle : contenu de chaque onglet identique au classeur de référence, hors deux lignes vides en plus avant la section « Financeurs couverts et financements absents » dans la référence (non reprises, demande limitée à l'ordre).

## Décisions

Aucune. Demande du porteur appliquée.

## Sources consultées

Aucune.

## Points ouverts / suite

Aucun.
