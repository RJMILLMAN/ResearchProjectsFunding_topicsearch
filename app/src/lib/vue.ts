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

