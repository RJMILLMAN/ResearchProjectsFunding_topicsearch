// Couleurs des graphiques. Une série : prune de la charte (#63003C). Plusieurs entités : palette catégorielle validée
// (guide de visualisation, emplacements 1 à 5 dans l'ordre), assignée par financeur et jamais par rang.
export const PRUNE = "#63003C";
export const COULEUR_FINANCEUR: Record<string, string> = {
  ANR: "#257de0",
  EC: "#f47230",
  IDF: "#00b894",
  INCA: "#f2a600",
  ANSES: "#ee7fac",
};
export const AUTRE = "#6a4ce2";
export const couleurFinanceur = (code: string) => COULEUR_FINANCEUR[code] ?? AUTRE;
