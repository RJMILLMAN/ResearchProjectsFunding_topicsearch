// Charte de l'Université Paris-Saclay, premier établissement chargé (D-12). Couleurs tirées du thème du gabarit
// institutionnel (modèle PowerPoint handicap_GEUPSaclay, décembre 2026), logos extraits du même modèle.
// Pour un autre établissement : copier ce fichier, remplacer les valeurs, et le désigner dans charte/index.ts.
import type { Charte } from "./types";

export const UPSACLAY: Charte = {
  code: "UPSACLAY",
  nom: "Université Paris-Saclay",
  nomCourt: "Paris-Saclay",
  service: "Direction de la Recherche et de la Valorisation",
  logos: {
    // Logo blanc pour les fonds prune, logo prune pour les fonds clairs (fichiers de public/marque/)
    clair: { src: "/marque/logo-upsaclay-blanc.png", ratio: 2.2018 },
    fonce: { src: "/marque/logo-upsaclay-prune.png", ratio: 2.2111 },
  },
  couleurs: {
    primaire: "#63003C",
    // Dix teintes de la couleur primaire, de la plus claire à la plus foncée, le prune de la charte à l'indice 6.
    // Générées par le générateur de couleurs de Mantine (themes.mantine.dev, teinte épinglée à 6) le 16/12/2026.
    primaireTeintes: [
      "#fdf2f6",
      "#e5c9d4",
      "#cca2b3",
      "#b37c94",
      "#995775",
      "#7f3158",
      "#63003c",
      "#500230",
      "#3e0325",
      "#2d0319",
    ],
    secondaire: "#E7007B",
    texte: "#313E48",
    texteSecondaire: "#656E76",
    trait: "#EAECED",
    fondDoux: "#F2F4F6",
    grille: "#E4E7EB",
  },
  police: "Open Sans",
  // Couleurs des financeurs dans les graphiques : une couleur fixe par entité, jamais par rang. ANR, Commission
  // européenne et Île-de-France passent tous les contrôles de daltonisme deux à deux (validate_palette.js,
  // --pairs all, 16/12/2026) ; INCa et Anses, très petits, ne sont distingués que dans l'anneau et les barres
  // (paires voisines validées) et regroupés en « Autres » gris dans les courbes.
  series: {
    financeurs: {
      ANR: "#970357", // prune clair de la charte
      EC: "#0E87C9", // bleu du gabarit
      IDF: "#E7007B", // magenta de la charte
      INCA: "#D08B00",
      ANSES: "#00A38D",
    },
    autre: "#8A939B",
  },
};
