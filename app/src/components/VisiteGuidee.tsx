"use client";

// Visite guidée du tableau de bord (Tour de Mantine), à la place de l'ancien paragraphe « Mode d'emploi » : chaque
// étape éclaire une zone de la page marquée par data-visite. Une zone absente ou masquée (petit écran, assistant non
// configuré) est sautée.
import { Button, Tour } from "@mantine/core";
import { IconRoute } from "@tabler/icons-react";
import { useEffect, useRef, useState } from "react";

type Etape = { cle: string; titre: string; texte: React.ReactNode };

const ETAPES: Etape[] = [
  {
    cle: "recherche",
    titre: "1. Chercher et filtrer",
    texte:
      "Cherchez des mots ou choisissez un périmètre, une période, un financeur. L'adresse de la page contient tous vos filtres : copiez-la pour retrouver ou partager exactement la même vue.",
  },
  {
    cle: "chiffres",
    titre: "2. Lire les chiffres clés",
    texte: "Les chiffres de la sélection. Un clic sur « projets financés » ouvre la liste des projets.",
  },
  {
    cle: "graphiques",
    titre: "3. Explorer les graphiques",
    texte:
      "Un clic sur une barre affine la sélection. Chaque graphique change de forme, se filtre et s'exporte en PNG ou en CSV.",
  },
  {
    cle: "assistant",
    titre: "4. Demander à l'assistant",
    texte: "Posez une question en langage courant : l'assistant règle les filtres pour vous, sans donner de chiffre lui-même.",
  },
  {
    cle: "export",
    titre: "5. Exporter",
    texte: "Rapport PowerPoint ou classeur Excel de la sélection affichée, avec les mêmes filtres que la page.",
  },
  {
    cle: "liste",
    titre: "6. Ouvrir un projet",
    texte: "Les projets de la sélection, les plus récents d'abord. Une fiche projet détaille partenaires, aides et sources.",
  },
];

// Première zone visible marquée data-visite=cle (une zone peut exister en double, l'une masquée selon l'écran)
function zone(cle: string): HTMLElement | null {
  const toutes = document.querySelectorAll<HTMLElement>(`[data-visite="${cle}"]`);
  return [...toutes].find((e) => e.getClientRects().length > 0) ?? null;
}

const CLE_VISITE = "rpf-visite-guidee-vue";

export default function VisiteGuidee() {
  const [active, setActive] = useState(false);
  const [etapes, setEtapes] = useState<Etape[]>([]);
  const cibles = useRef(new Map<string, React.RefObject<HTMLElement | null>>());

  function demarrer() {
    const presentes = ETAPES.filter((e) => {
      const el = zone(e.cle);
      if (el) cibles.current.set(e.cle, { current: el });
      return !!el;
    });
    setEtapes(presentes);
    setActive(presentes.length > 0);
  }

  // Première visite (demande du porteur du 17/12/2026) : la visite démarre seule, une fois par navigateur ; le bouton
  // la relance à tout moment. Stockage du navigateur indisponible : pas de démarrage automatique.
  useEffect(() => {
    let premiere = false;
    try {
      premiere = window.localStorage.getItem(CLE_VISITE) === null;
      if (premiere) window.localStorage.setItem(CLE_VISITE, new Date().toISOString());
    } catch {
      premiere = false;
    }
    if (!premiere) return;
    const t = window.setTimeout(demarrer, 800);
    return () => window.clearTimeout(t);
  }, []);

  return (
    <>
      <Button variant="default" size="xs" leftSection={<IconRoute size={16} />} onClick={demarrer}>
        Visite guidée
      </Button>
      <Tour
        active={active}
        onClose={() => setActive(false)}
        color="charte"
        labels={{
          skip: "Passer",
          back: "Précédent",
          next: "Suivant",
          close: "Terminer",
          stepCounter: (n, total) => `${n} sur ${total}`,
          beacon: "Commencer la visite",
        }}
      >
        {etapes.map((e) => (
          <Tour.Step key={e.cle} target={cibles.current.get(e.cle)} title={e.titre} position="bottom">
            {e.texte}
          </Tour.Step>
        ))}
      </Tour>
    </>
  );
}
