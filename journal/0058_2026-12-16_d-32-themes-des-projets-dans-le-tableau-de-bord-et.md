# 0058 · 2026-12-16 · D-32 : thèmes des projets dans le tableau de bord et les exports

- **Jalon / tâches** : M3 (bloc « Thèmes des projets », D-32), M7.2 (exports, première version)
- **Commit** : « D-32 : thèmes des projets dans le tableau de bord et les exports » (Journal: 0058)

## Contexte

Le porteur a validé le seuil et la mise en production (journal 0057). L'action `themes` (run 49682405380) a écrit les thèmes en production : 4 516 thèmes, 9 597 liens, 3 833 projets classés sur 5 345 classables, 1 749 thèmes distincts, score minimal 0,845. L'interface attendait la vue `app_theme_projet` pour être publiée.

## Réalisé

- [`requetes.ts`](../app/src/lib/requetes.ts) : thèmes et champs de la sélection, classés par nombre de projets, et thèmes de la fiche (clés de cache `vue-ensemble-v8`, `fiche-v6`).
- [`openalex.ts`](../app/src/lib/openalex.ts) : noms français des domaines et des champs OpenAlex.
- [`vue.ts`](../app/src/lib/vue.ts), [`page.tsx`](../app/src/app/page.tsx) : graphiques « Thèmes des projets » et « Champs disciplinaires des projets », filtre Domaine, note de couverture.
- Fiche projet ([`page.tsx`](../app/src/app/projets/[id]/page.tsx)) : section « Thèmes (taxonomie OpenAlex) » avec le score.
- Exports : onglet « Thèmes OpenAlex » dans le classeur ([`export-xlsx.ts`](../app/src/lib/export-xlsx.ts)), diapositive des thèmes dans le rapport ([`export-pptx.ts`](../app/src/lib/export-pptx.ts)).
- Docs : [`tableau-de-bord.md`](../docs/tableau-de-bord.md) (section D-32), [`handoff.md`](../handoff.md).
- Contrôle local sur la base d'essai, avec la migration 0007 et des thèmes fictifs : accueil, fiche, xlsx et pptx répondent 200, aucune erreur dans la console.

## Décisions

Aucune nouvelle.

## Sources consultées

- [S63](../docs/sources.md#s63), [S64](../docs/sources.md#s64), [S65](../docs/sources.md#s65).

## Points ouverts / suite

- Traduction des libellés de thèmes (en anglais pour l'instant).
- `bge-m3` (modèle de CRISalid) dans un second temps.
