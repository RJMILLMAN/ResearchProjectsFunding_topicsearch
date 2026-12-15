import type { Metadata, Viewport } from "next";
import Link from "next/link";
import Nav from "@/components/Nav";
import { MISE_A_JOUR } from "@/lib/data";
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

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="fr">
      <body>
        <a className="skip" href="#contenu">
          Aller au contenu
        </a>
        <header className="site">
          <div className="wrap">
            <Link className="brand" href="/">
              Projets de recherche financés
            </Link>
            <Nav />
          </div>
        </header>
        <main id="contenu" className="wrap">
          {children}
        </main>
        <footer className="site">
          <div className="wrap">
            <span>
              Version de démonstration, mise à jour le {MISE_A_JOUR}. Données ouvertes de l&apos;ANR, de la Commission
              européenne (CORDIS) et du ministère chargé de la recherche (scanR, PCRI).
            </span>
            <span>
              Données dérivées publiées sous licence <span className="nowrap">ODbL 1.0</span>, avec mention des
              producteurs (détail sur la page <Link href="/sources">Sources</Link>).
            </span>
          </div>
        </footer>
      </body>
    </html>
  );
}
