// Charte active de l'application. Un seul établissement jusqu'au jalon M9 (D-12) : l'Université Paris-Saclay.
import { UPSACLAY } from "./upsaclay";

export const CHARTE = UPSACLAY;
export type { Charte } from "./types";

// Couleur sans « # », pour PowerPoint (pptxgenjs) et Excel (exceljs, précédée de l'opacité FF)
export const hex = (c: string) => c.replace("#", "").toUpperCase();
