# 0051 · 2026-12-15 · Graphiques lisibles, filtres et exports par graphique, charte Paris-Saclay

- **Jalon / tâches** : M3.4, M3.5 (export CSV par graphique en plus du PNG), M3.6
- **Commit** : « Graphiques lisibles, filtres et exports par graphique, charte Paris-Saclay » (Journal: 0051)

## Contexte

Demande du porteur (16/12/2026, heure locale), avec en modèle le rapport `handicap_GEUPSaclay_2022-2026_20261210.pptx` :
- 0. vérifier les marges des graphiques : dates qui se chevauchent, textes tronqués, retours à la ligne ; inverser titre et sous-titre ; thématiques lisibles (financeur et thématique) ; dispositifs en libellés, éventuellement en bulles dispositif × année ;
- 1. reprendre la charte de l'Université (site et ressources de marque sur Cirrus) ;
- 2. des filtres pour chaque graphique, avec export PNG (graphique) et CSV (données).

Défauts constatés sur la production avant correction :
- « 2025 » et « 2026 » superposés sur l'axe des années ;
- libellés coupés (« Appel à projets génériqu… », noms de financeurs dans la légende) ;
- thématiques illisibles (« CE20 : 2015 - 2026 - Bio… », financeurs mélangés).

## Réalisé

- [`Graphique.tsx`](../app/src/components/Graphique.tsx) réécrit :
  - dessin à la largeur réelle du conteneur (`ResizeObserver`), le texte n'est plus réduit ;
  - libellés repliés sur trois lignes au plus ;
  - années étiquetées sans chevauchement (`etiquettesX`) ;
  - titre descriptif, puis le message en prune ;
  - nouveau type « bulles » (lignes × années) ;
  - réglages propres : filtre de groupe (Financeur, Échelle ; les points de même clé sont additionnés sur « Tous »), nombre de lignes affichées, séries masquables par la légende ;
  - export PNG (titre, message, légende, source, repliés) et export CSV (point-virgule, UTF-8 avec BOM).
- Données des graphiques réunies dans `graphiques()` ([`vue.ts`](../app/src/lib/vue.ts)), commune au tableau de bord, à la page Projets et aux futurs exports.
- Requêtes ([`requetes.ts`](../app/src/lib/requetes.ts), cache `vue-ensemble-v6`) :
  - thématiques nettoyées (« CE20 · Biologie des animaux… ») par financeur, sans limite ;
  - laboratoires par financeur ;
  - familles de dispositifs (libellé sans l'année) par financeur et par année, avec la liste de leurs dispositifs pour le clic.
- Tableau de bord : six graphiques réglables. Les thématiques sont filtrées sur l'ANR par défaut, avec les projets sans thématique en note. Les dispositifs sont regroupés en familles (l'Appel à projets générique réunit 2 772 projets sur 13 codes annuels) et affichables en bulles famille × année. La fiche projet et la page Projets suivent le nouveau titre-message.
- Charte : couleurs tirées du thème du modèle (prune `#63003C`, texte `#313E48`, gris `#656E76`, `#EAECED`, magenta `#E7007B`).
  - En-tête prune avec le logo blanc, logo prune en pied de page ([`public/marque`](../app/public/marque), extraits du modèle).
  - Open Sans servie par l'application (`@fontsource/open-sans`, paquet npm, sans service de polices).
  - Couleurs des financeurs ([`couleurs.ts`](../app/src/lib/couleurs.ts)) : ANR `#970357` (prune clair de la charte), Commission européenne `#0E87C9` (bleu du modèle), Île-de-France `#E7007B`. Les trois passent les contrôles de daltonisme deux à deux (`validate_palette.js --pairs all`). INCa `#D08B00` et Anses `#00A38D` ne passent qu'en paires voisines : ils sont regroupés en « Autres » gris dans les courbes. Le prune `#63003C` reste la teinte des graphiques à une série ; il est trop sombre pour la bande de luminosité d'une palette catégorielle.
- Contrôles : `npm test` (8), `tsc`, `next build`, captures sur la base locale `rpf_test`.
- Documentation : [`tableau-de-bord.md`](../docs/tableau-de-bord.md), section « Graphiques et charte (itération du 16/12/2026) ».

## Décisions

Aucune `D-xx`. Choix de mise en forme demandés par le porteur.

## Sources consultées

- Modèle du porteur `handicap_GEUPSaclay_2022-2026_20261210.pptx` (thème, logos, mise en page des graphiques).
- Site de l'Université : https://www.universite-paris-saclay.fr/ (structure de l'en-tête et des titres de section).
- Ressources de marque sur Cirrus : **non accessibles** depuis la session (page authentifiée, robots refusés). Signalé au porteur ; à joindre au dépôt si d'autres couleurs secondaires doivent être reprises.

## Points ouverts / suite

- Libellés encore bruts dans les familles de dispositifs (« BLANC », « Blanc », « JCJC », deux écritures des actions Marie Skłodowska-Curie) : à reprendre dans le référentiel des libellés (D-29), avec une source.
- Page Dispositifs et normalisation AAPG 2014, export PPT et XLSX, thèmes des projets (D-32) : entrées suivantes.
