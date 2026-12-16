"use client";

// Thème Mantine construit à partir de la charte active : couleur primaire et ses dix teintes, police, textes et
// traits de la charte. Changer d'établissement ne demande que de changer la charte (charte/index.ts).
import { createTheme, type CSSVariablesResolver } from "@mantine/core";
import { CHARTE } from ".";

const c = CHARTE.couleurs;
const pile = `"${CHARTE.police}", system-ui, -apple-system, "Segoe UI", Roboto, sans-serif`;

export const theme = createTheme({
  primaryColor: "charte",
  // Le prune de la charte est la teinte 6 (générateur de couleurs épinglé), aussi en mode sombre
  primaryShade: { light: 6, dark: 6 },
  colors: { charte: c.primaireTeintes },
  fontFamily: pile,
  headings: { fontFamily: pile, fontWeight: "700" },
  defaultRadius: "md",
  cursorType: "pointer",
});

// Textes et traits de la charte en mode clair (seul mode proposé : celui des supports institutionnels)
export const resolver: CSSVariablesResolver = () => ({
  variables: {},
  light: {
    "--mantine-color-text": c.texte,
    "--mantine-color-dimmed": c.texteSecondaire,
    "--mantine-color-default-border": "#d5d9de",
  },
  dark: {},
});
