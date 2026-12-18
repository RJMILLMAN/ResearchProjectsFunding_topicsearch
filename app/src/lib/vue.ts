// Aides d'affichage communes au tableau de bord et à la page Projets.
import type { Cellule, Courbe, Point } from "@/components/Graphique";
import { AUTRE, couleurFinanceur, nomCourt } from "./couleurs";
import { avec, estGrandEtablissement, type Filtres as TFiltres } from "./filtres";
import { champFr, domaineFr } from "./openalex";
import { libelleRequete } from "./thematiques";
import { libelleSelection } from "./perimetres";
import { libelleAvancee } from "./avancee";
import { clics } from "./clics";
import type { OptionsAffichage, VueEnsemble } from "./requetes";

export function libellePerimetre(f: TFiltres, o: OptionsAffichage) {
  if (estGrandEtablissement(f)) return "grand établissement";
  return libelleSelection(f.perimetre, (c) => o.noeuds.find((n) => n.node_code === c)?.label);
}

// Choix de méthode et source du montant d'aide (D-33), repris partout où une aide est affichée
export const NOTE_AIDE =
  "Aide reçue : montant publié par le financeur pour chaque partenaire ; à défaut (projets PIA / France 2030, dont " +
  "l'ANR ne publie pas l'aide par partenaire), montant publié par scanR, retenu s'il ne dépasse pas l'aide totale du " +
  "projet. Une participation publiée par plusieurs sources n'est comptée qu'une fois.";

export function noteSource(f: TFiltres, o: OptionsAffichage, maj: string | null) {
  const rq = libelleRequete(f.requete, f.confiance);
  return `Source : ANR, Commission européenne, scanR · Périmètre : ${libellePerimetre(f, o)}, ${f.debut ?? 2010}-${
    f.fin ?? "aujourd'hui"
  }${rq ? ` · Thème : ${rq}` : ""}${f.avancee.length ? ` · ${libelleAvancee(f.avancee)}` : ""}${clics(f).map((c) => ` · ${c.libelle} : ${c.valeur}`).join("")} · Mise à jour : ${maj ?? "?"}`;
}

// Courbes par financeur : ANR, Commission européenne et Île-de-France ; INCa et Anses réunis en « Autres » (gris)
export function series(v: VueEnsemble, _noms?: Map<string, string>): Courbe[] {
  const principaux = ["ANR", "EC", "IDF"];
  const out: Courbe[] = [];
  for (const fid of principaux) {
    const pts = v.series.filter((s) => s.funder_id === fid).map((s) => ({ x: s.annee, y: s.n }));
    if (pts.length) out.push({ nom: nomCourt(fid), couleur: couleurFinanceur(fid), points: pts });
  }
  const autres = v.series.filter((s) => !principaux.includes(s.funder_id));
  if (autres.length) {
    const parAn = new Map<number, number>();
    for (const s of autres) parAn.set(s.annee, (parAn.get(s.annee) ?? 0) + s.n);
    const qui = [...new Set(autres.map((s) => nomCourt(s.funder_id)))].join(", ");
    out.push({ nom: `Autres (${qui})`, couleur: AUTRE, points: [...parAn].map(([x, y]) => ({ x, y })) });
  }
  return out;
}

// ---------- Données des graphiques (tableau de bord, page Projets, exports) ----------

export type Graphiques = {
  annees: Point[];
  pic: { annee: string; n: number } | null;
  financeurs: Point[];
  familles: Point[];
  cellules: Cellule[];
  themes: Point[];
  notesThemes: Record<string, string>;
  noeuds: Point[];
  noeudsDetail: Point[];
  labos: Point[];
  montantsAnnees: Point[];
  montantsFinanceurs: Point[];
  sujets: Point[]; // D-32 : thèmes OpenAlex des projets
  champs: Point[];
};

const nonClasse = (l: string) => /^non (class|renseign)/i.test(l);

// base : chemin de la page où mènent les clics (« / » ou « /projets »)
export function graphiques(v: VueEnsemble, f: TFiltres, base = "/"): Graphiques {
  const lien = (m: Partial<TFiltres>) => `${base}${avec(f, m)}`;
  const annees: Point[] = v.annees.map((l) => ({
    cle: l.cle,
    libelle: l.libelle,
    valeur: l.n_projets,
    href: lien({ debut: Number(l.cle), fin: Number(l.cle) }),
  }));
  const top = [...v.annees].sort((a, b) => b.n_projets - a.n_projets)[0];
  // Montants (aide reçue par le périmètre, D-42) par année d'appel et par financeur
  const montantsAnnees: Point[] = v.annees.map((l) => ({
    cle: l.cle,
    libelle: l.libelle,
    valeur: Math.round(l.aide ?? 0),
    href: lien({ debut: Number(l.cle), fin: Number(l.cle) }),
  }));
  const montantsFinanceurs: Point[] = v.financeurs
    .filter((l) => (l.aide ?? 0) > 0)
    .map((l) => ({
      cle: l.cle,
      libelle: nomCourt(l.cle),
      valeur: Math.round(l.aide ?? 0),
      couleur: couleurFinanceur(l.cle),
      href: lien({ financeur: [l.cle] }),
    }));
  const financeurs: Point[] = v.financeurs.map((l) => ({
    cle: l.cle,
    libelle: nomCourt(l.cle),
    valeur: l.n_projets,
    couleur: couleurFinanceur(l.cle),
    href: lien({ financeur: [l.cle] }),
  }));
  // Familles de dispositifs (libellé sans année) : un clic filtre sur tous les dispositifs de la famille
  const ids = new Map<string, Set<string>>();
  for (const x of v.familles) {
    const k = `${x.groupe}|${x.famille}`;
    if (!ids.has(k)) ids.set(k, new Set());
    for (const i of x.ids) ids.get(k)!.add(i);
  }
  const lienFamille = (k: string) => {
    const s = [...(ids.get(k) ?? [])];
    return s.length && s.length <= 20 ? lien({ dispositif: s }) : null;
  };
  // Une barre par famille : total de toutes les années d'appel
  const parFamille = new Map<string, Point>();
  for (const x of v.familles) {
    const k = `${x.groupe}|${x.famille}`;
    const d = parFamille.get(k);
    if (d) d.valeur += x.n_projets;
    else parFamille.set(k, { cle: k, libelle: x.famille, valeur: x.n_projets, groupe: nomCourt(x.groupe), href: lienFamille(k) });
  }
  const familles: Point[] = [...parFamille.values()].sort((a, b) => b.valeur - a.valeur);
  const cellules: Cellule[] = v.familles
    .filter((x) => x.annee !== null)
    .map((x) => ({
      ligne: `${x.groupe}|${x.famille}`,
      libelle: x.famille,
      x: x.annee as number,
      valeur: x.n_projets,
      groupe: nomCourt(x.groupe),
      href: lienFamille(`${x.groupe}|${x.famille}`),
    }));
  const themes: Point[] = v.thematiques
    .filter((l) => !nonClasse(l.libelle))
    .map((l) => {
      const classe = l.cle.slice(l.cle.indexOf("|") + 1);
      return { cle: l.cle, libelle: l.libelle, valeur: l.n_projets, groupe: nomCourt(l.groupe ?? ""), href: classe ? lien({ thematique: classe }) : null };
    });
  const sansTheme = new Map<string, number>();
  for (const l of v.thematiques.filter((x) => nonClasse(x.libelle))) {
    const g = nomCourt(l.groupe ?? "");
    sansTheme.set(g, (sansTheme.get(g) ?? 0) + l.n_projets);
  }
  const notesThemes: Record<string, string> = {};
  for (const [g, n] of sansTheme)
    notesThemes[g] = `${new Intl.NumberFormat("fr-FR").format(n)} projet${n > 1 ? "s" : ""} de ce financeur sans thématique publiée, non représenté${n > 1 ? "s" : ""}.`;
  // Périmètres : « GE,UA » (grand établissement et universités partenaires) s'ouvre sur les deux codes
  const versPoint = (l: VueEnsemble["noeuds"][number]): Point => ({
    cle: l.cle,
    libelle: l.libelle,
    valeur: l.n_projets,
    groupe: l.groupe ?? null,
    niveau: l.niveau ?? 0,
    href: lien({ perimetre: l.cle.split(",") }),
  });
  const noeuds: Point[] = v.noeuds.map(versPoint);
  const noeudsDetail: Point[] = v.noeudsDetail.map(versPoint);
  const labos: Point[] = v.laboratoires.map((l) => ({
    cle: l.cle,
    libelle: l.libelle,
    valeur: l.n_projets,
    groupe: nomCourt(l.groupe ?? ""),
    href: lien({ perimetre: [l.cle] }),
  }));
  // D-32 : thèmes OpenAlex (libellé anglais, champ en français), filtrables par domaine
  const themesOA: Point[] = v.themes.map((t) => ({
    cle: t.cle,
    libelle: `${t.libelle} (${champFr(t.champ)})`,
    valeur: t.n_projets,
    groupe: domaineFr(t.groupe),
    href: lien({ theme: t.cle }),
  }));
  const champs: Point[] = v.champs.map((c) => ({
    cle: c.cle,
    libelle: champFr(c.libelle),
    valeur: c.n_projets,
    groupe: domaineFr(c.groupe),
    href: lien({ champ: c.cle }),
  }));
  return {
    annees,
    pic: top ? { annee: top.libelle, n: top.n_projets } : null,
    financeurs,
    montantsAnnees,
    montantsFinanceurs,
    familles,
    cellules,
    themes,
    notesThemes,
    noeuds,
    noeudsDetail,
    labos,
    sujets: themesOA,
    champs,
  };
}
