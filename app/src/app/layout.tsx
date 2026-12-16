import type { Metadata, Viewport } from "next";
import { ColorSchemeScript, mantineHtmlProps } from "@mantine/core";
import Cadre from "@/components/Cadre/Cadre";
import Fournisseur from "@/components/Fournisseur";
import { MISE_A_JOUR } from "@/lib/data";
import "@fontsource/open-sans/latin-400.css";
import "@fontsource/open-sans/latin-600.css";
import "@fontsource/open-sans/latin-700.css";
// Styles de Mantine dans une couche CSS : les modules de l'application passent devant sans surenchère de sélecteurs
import "@mantine/core/styles.layer.css";
import "./globals.css";

export const metadata: Metadata = {
  title: {
    default: "Projets de recherche financés",
    template: "%s · Projets de recherche financés",
  },
  description:
    "Recensement des projets de recherche financés à partir de données ouvertes (ANR, Commission européenne, scanR). Version de démonstration.",
  robots: { index: false, follow: false },
};

export const viewport: Viewport = { width: "device-width", initialScale: 1 };

// Mode clair seul : celui des supports institutionnels de la charte
export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="fr" {...mantineHtmlProps}>
      <head>
        <ColorSchemeScript forceColorScheme="light" />
      </head>
      <body>
        <Fournisseur>
          <Cadre miseAJour={MISE_A_JOUR}>{children}</Cadre>
        </Fournisseur>
      </body>
    </html>
  );
}
