# 0076 · 2026-12-17 · Périmètres : ordre par volume, menu à plat, visite à la première venue

- **Jalon / tâches** : M3.2 (vue par périmètre), suite des journaux [0074](0074_2026-12-17_perimetres-par-tutelles.md) et [0075](0075_2026-12-17_menu-perimetre-champ-de-recherche-vide-apres-une-s.md)
- **Commit** : « Périmètres : ordre par volume, menu à plat, visite à la première venue » (Journal: 0076)

## Contexte

Corrections demandées par le porteur le 17/12/2026, après la mise en ligne des périmètres par tutelles :

1. Graphique des périmètres trié par nombre de projets.
2. Interrupteur du détail identique à celui de la boîte d'export.
3. Premier niveau du menu sélectionnable à plat. Détail aussi sur le graphique « Projets de la sélection, par périmètre institutionnel ».
4. Ordre du menu : Grand établissement, Universités associées, trait, Périmètre composantes, trait, Établissements composantes, trait, Organismes de recherche partenaires.
   - Le trait est court et aligné à gauche, de la teinte des titres de groupe des suggestions.
5. Lenteur à la réouverture du menu : analyse et correction.
6. Visite guidée lancée automatiquement à la première visite.

Le porteur valide aussi les deux points restants du journal 0074 :
- adaptation de `rpf reconstruire`, au parking lot ;
- contrôle des tutelles RNSR à refaire à chaque mise à jour du RNSR, sans automatisation.

## Réalisé

- **Graphique** ([`requetes.ts`](../app/src/lib/requetes.ts), [`page.tsx`](../app/src/app/page.tsx)) :
  - vue de base triée par nombre de projets ;
  - avec l'interrupteur, chaque périmètre est suivi de ses établissements, organismes ou facultés, par volume ;
  - avec plusieurs périmètres choisis, le graphique « de la sélection » a le même interrupteur ;
  - l'export PowerPoint suit le même tri.
- **Interrupteur** ([`Graphique.tsx`](../app/src/components/Graphique/Graphique.tsx)) : taille `xs`, comme « Avec le détail financier (aide reçue) ».
- **Menu Périmètre** ([`SelecteurPerimetre.tsx`](../app/src/components/SelecteurPerimetre.tsx), [CSS](../app/src/components/SelecteurPerimetre.module.css)) :
  - premier niveau à plat, dans l'ordre demandé ; chaque ligne a sa case et son bouton de dépliage ;
  - les traits séparent les niveaux et occupent les quatre cinquièmes de la largeur ;
  - les lignes n'ont plus de trait individuel ;
  - la logique de sélection ([`perimetres.ts`](../app/src/lib/perimetres.ts)) est inchangée : cocher « Grand établissement » coche ses trois périmètres.
- **Lenteur à la réouverture** :
  - *Cause 1* : à l'ouverture, le focus allait sur le champ de recherche, dont la liste de suggestions s'ouvrait et masquait l'arbre.
  - *Correction 1* : les suggestions ne s'ouvrent plus que lorsqu'on tape, et le menu ne force plus le focus.
  - *Cause 2* : après « Valider », le champ gardait l'ancien choix pendant le calcul de la page, 1 à 3 s mesurées en ligne pour une sélection nouvelle.
  - *Correction 2* : le champ affiche tout de suite le nouveau choix, avec un indicateur de calcul ; la navigation passe en transition dans [`Filtres.tsx`](../app/src/components/Filtres.tsx).
  - *Mesure en local* : réouverture du menu en 0,08 s.
- **Visite guidée** ([`VisiteGuidee.tsx`](../app/src/components/VisiteGuidee.tsx)) :
  - elle démarre seule à la première visite, une fois par navigateur, notée dans le stockage local ;
  - elle ne redémarre pas au rechargement et reste disponible avec le bouton ;
  - si le stockage local est indisponible, elle ne démarre pas toute seule.

## Décisions

Aucune nouvelle ; demandes du porteur appliquées.

## Sources consultées

Aucune.

## Points ouverts / suite

- **Captures** à 1400 et 390 px : menu à plat avec traits, choix partiel (Universités associées), vue de base triée, détail de la sélection, visite automatique.
