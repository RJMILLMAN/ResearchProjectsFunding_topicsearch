# 0059 · 2026-12-16 · Interface en Mantine et charte par établissement

- **Jalon / tâches** : M3 (itération de l'interface), préparation de M9 (charte par établissement, D-12)
- **Commit** : « Interface en Mantine et charte par établissement » (Journal: 0059)

## Contexte

Demande du porteur du 16/12/2026 : Mantine devient la ressource de l'application pour les composants, les thèmes et les styles, les hooks et les formulaires. Il remplace le CSS et les composants faits main, coûteux à maintenir, et doit faciliter l'adaptation à d'autres établissements et à d'autres chartes graphiques. Condition posée : ne rien perdre (informations, données, visualisations, exports).

## Réalisé

- **Paquets** : `@mantine/core` et `@mantine/hooks` 9.9.1 (dernière version stable ; la 10 n'existe qu'en alpha), `@tabler/icons-react` ; PostCSS de Mantine ([`postcss.config.cjs`](../app/postcss.config.cjs)), import optimisé ([`next.config.ts`](../app/next.config.ts)). Aucun service payant.
- **Charte par établissement** ([`app/src/charte/`](../app/src/charte/)) : nom, logos, couleur primaire et ses dix teintes (générateur de couleurs de Mantine, prune `#63003C` épinglé à la teinte 6), textes, couleurs des financeurs, police. Thème Mantine ([`theme.ts`](../app/src/charte/theme.ts)), couleurs des graphiques ([`couleurs.ts`](../app/src/lib/couleurs.ts)) et exports PowerPoint et Excel lisent ces valeurs au lieu de couleurs écrites en dur.
- **Cadre** ([`Cadre/`](../app/src/components/Cadre/Cadre.tsx)) : `AppShell`, en-tête à la couleur de la charte, logo clair, navigation, menu repliable sur téléphone (`Burger`), pied de page avec le logo foncé.
- **Composants réécrits** : formulaire ([`Filtres.tsx`](../app/src/components/Filtres.tsx) : `TextInput`, `Select`, `MultiSelect` avec recherche sans accents, `NumberInput`, `Collapse`), bulles « i » (`Tooltip` au survol, au focus et au toucher), boîte d'export (`Button`), copie du lien (`CopyButton`), assistant à venir, présentation, chiffres clés (`Stat`), tableaux (`Table`), table des dispositifs (tri, recherche, export CSV), fiche projet, pages Méthode et Sources (`Typography`), accueil de secours sur les référentiels.
- **Graphiques** ([`Graphique/`](../app/src/components/Graphique/Graphique.tsx)) : dessin SVG conservé tel quel ; cadre, réglages (`SegmentedControl`, `Select`), exports PNG et CSV et tableau des données en Mantine.
- **Styles** : feuille globale réduite à deux lignes ; styles de Mantine dans une couche CSS, un module CSS par composant. Vérificateur de Mantine (`mantine-ui check`) : 0 erreur, 0 avertissement.
- **Contrôle sans perte**, sur la base d'essai locale, avant et après :
  - textes et liens des huit vues (accueil, laboratoires, projets, fiche, dispositifs, méthode, sources, accueil filtré) comparés. Aucun lien perdu. Les seuls mots absents du texte visible sont ceux des bulles et des options de listes, qui ne s'affichent qu'à l'ouverture, et des titres cachés devenus des libellés d'accessibilité ;
  - les 22 bulles ouvertes une à une : textes identiques ;
  - filtres soumis (laboratoires, financeur, années, dispositif conservé), type de graphique, filtre local, exports PNG et CSV, tableau des données, légende masquable, liens des barres, recherche, tri et export de la table des dispositifs, bulle au clavier, copie du lien, menu sur téléphone : tous fonctionnent ;
  - exports `/export/pptx`, `/export/xlsx`, `/projets/export` : réponse 200 ;
  - aucune erreur dans la console, aucun débordement horizontal à 390 px ;
  - tests de l'application (8) et vérification des types passés.
- Docs : [`app/README.md`](../app/README.md), [`tableau-de-bord.md`](../docs/tableau-de-bord.md) (section « Interface en Mantine »), [`CLAUDE.md`](../CLAUDE.md) (carte du dépôt).

## Décisions

- Choix du porteur (16/12/2026) : Mantine pour l'interface. Ce n'est pas une décision `D-xx` du registre.
- Choix d'exécution, à revoir si le porteur le souhaite :
  - Mantine 9.9.1 stable plutôt que la 10 alpha ;
  - dessin SVG des graphiques conservé, faute d'équivalent dans Mantine Charts pour le repli des libellés et l'export PNG avec source ;
  - tableaux en `Table` (le `DataGrid` de Mantine n'existe qu'en 10 alpha) ;
  - mode clair seul.

## Sources consultées

- Documentation de Mantine : https://mantine.dev/llms/guides-next.md, https://mantine.dev/llms/q-server-components.md, https://mantine.dev/llms/core-stat.md (bibliothèque de code, pas une source de données : pas d'entrée dans le catalogue).

## Points ouverts / suite

- Logos des exports encore en base64 propres à Paris-Saclay ([`logos.ts`](../app/src/lib/logos.ts)) : à brancher sur la charte en M9.
- `npm audit` : vulnérabilités antérieures inchangées (image-size, unzipper, glob par exceljs), sans exposition dans l'application (journal 0053).
