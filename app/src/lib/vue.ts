// Aides d'affichage communes au tableau de bord et à la page Projets.
import type { Courbe } from "@/components/Graphique";
import { couleurFinanceur } from "./couleurs";
import { estGrandEtablissement, type Filtres as TFiltres } from "./filtres";
import type { OptionsAffichage, VueEnsemble } from "./requetes";

export function libellePerimetre(f: TFiltres, o: OptionsAffichage) {
  if (estGrandEtablissement(f)) return "grand établissement";
  const noms = f.perimetre.map((c) => o.noeuds.find((n) => n.node_code === c)?.label ?? (c === "LABO" ? "laboratoires" : c));
  return noms.length > 3 ? `${noms.slice(0, 3).join(", ")} et ${noms.length - 3} autres` : noms.join(", ");
}

// Choix de méthode et source du montant d'aide (D-33), repris partout où une aide est affichée
export const NOTE_AIDE =
  "Aide reçue : montant publié par le financeur pour chaque partenaire ; à défaut (projets PIA / France 2030, dont " +
  "l'ANR ne publie pas l'aide par partenaire), montant publié par scanR, retenu s'il ne dépasse pas l'aide totale du " +
  "projet. Une participation publiée par plusieurs sources n'est comptée qu'une fois (D-33).";

export function noteSource(f: TFiltres, o: OptionsAffichage, maj: string | null) {
  return `Source : ANR, Commission européenne, scanR · Périmètre : ${libellePerimetre(f, o)}, ${f.debut ?? 2010}-${
    f.fin ?? "aujourd'hui"
  } · Mise à jour : ${maj ?? "?"}`;
}

export function series(v: VueEnsemble, noms: Map<string, string>): Courbe[] {
  const financeurs = [...new Set(v.series.map((s) => s.funder_id))];
  return financeurs.map((fid) => ({
    nom: noms.get(fid)?.replace(/\s*\(.*\)$/, "") ?? fid,
    couleur: couleurFinanceur(fid),
    points: v.series.filter((s) => s.funder_id === fid).map((s) => ({ x: s.annee, y: s.n })),
  }));
}

