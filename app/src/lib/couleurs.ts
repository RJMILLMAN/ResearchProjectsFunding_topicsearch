// Couleurs des graphiques, tirées du gabarit institutionnel de l'Université Paris-Saclay (thème du modèle PowerPoint
// handicap_GEUPSaclay, décembre 2026) : prune #63003C pour une série ; pour les financeurs, une couleur fixe par
// entité, jamais par rang. ANR, Commission européenne et Île-de-France passent tous les contrôles de daltonisme deux à
// deux (validate_palette.js, --pairs all, 16/12/2026) ; INCa et Anses, très petits, ne sont distingués que dans
// l'anneau et les barres (paires voisines validées) et regroupés en « Autres » gris dans les courbes.
export const PRUNE = "#63003C";
export const COULEUR_FINANCEUR: Record<string, string> = {
  ANR: "#970357", // prune clair de la charte
  EC: "#0E87C9", // bleu du gabarit
  IDF: "#E7007B", // magenta de la charte
  INCA: "#D08B00",
  ANSES: "#00A38D",
};
export const AUTRE = "#8A939B";
export const couleurFinanceur = (code: string) => COULEUR_FINANCEUR[code] ?? AUTRE;

// Noms courts des financeurs dans les graphiques (le nom complet reste dans les filtres et les fiches)
export const NOM_COURT: Record<string, string> = {
  ANR: "ANR",
  EC: "Commission européenne",
  IDF: "Région Île-de-France",
  INCA: "INCa",
  ANSES: "Anses",
};
export const nomCourt = (code: string) => NOM_COURT[code] ?? code;
