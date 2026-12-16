// Couleurs des graphiques, lues dans la charte de l'établissement (charte/upsaclay.ts) : couleur primaire pour une
// série, une couleur fixe par financeur, jamais par rang ; « Autres » en gris.
import { CHARTE } from "@/charte";

export const PRUNE = CHARTE.couleurs.primaire;
export const COULEUR_FINANCEUR: Record<string, string> = CHARTE.series.financeurs;
export const AUTRE = CHARTE.series.autre;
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
