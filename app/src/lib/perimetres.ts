// Périmètres institutionnels par tutelles (révision de D-41, 17/12/2026, config/perimetres_tutelles.yaml) :
// arbre du menu, sélection et vue du graphique. Module sans dépendance, testé par perimetres.test.ts (node --test).
//
// Niveaux : grand établissement (GE) et universités associées (UA) ; périmètres (Périmètre composantes,
// Établissements composantes, Organismes de recherche partenaires) ; établissements, organismes ou facultés ;
// laboratoires. Un laboratoire relève d'un seul périmètre, mais parfois de plusieurs organismes ou établissements.

export type NoeudBrut = { node_code: string; scale_code: string; label: string; parent_code?: string | null };
export type LienLabo = { labo_code: string; parent_code: string };

export type Branche = { code: string; libelle: string; enfants: Branche[] };

export const GE = "GE";
export const UA = "UA";
export const NOEUD_UA = "UA-UNIVERSITES-ASSOCIEES";
export const BASE_GE_UA = [GE, UA];

// Ordre d'affichage des périmètres, comme dans la définition (vue de base)
export const PERIMETRES = ["GE-PERIMETRE-COMPOSANTES", "GE-ETABLISSEMENTS-COMPOSANTES", "GE-ORGANISMES-PARTENAIRES"];

const parLibelle = (a: Branche, b: Branche) => a.libelle.localeCompare(b.libelle, "fr", { sensitivity: "base" });

export function arbre(noeuds: NoeudBrut[], liens: LienLabo[]): Branche[] {
  const libelle = new Map(noeuds.map((n) => [n.node_code, n.label]));
  const labosDe = new Map<string, string[]>();
  for (const l of liens) labosDe.set(l.parent_code, [...(labosDe.get(l.parent_code) ?? []), l.labo_code]);
  const ent = noeuds.filter((n) => n.scale_code === "ENT");
  const entCodes = new Set(ent.map((n) => n.node_code));
  const parentsDe = new Map<string, string[]>();
  for (const l of liens) parentsDe.set(l.labo_code, [...(parentsDe.get(l.labo_code) ?? []), l.parent_code]);
  const feuille = (c: string): Branche => ({ code: c, libelle: libelle.get(c) ?? c, enfants: [] });
  const labos = (parent: string) => (labosDe.get(parent) ?? []).map(feuille).sort(parLibelle);
  // Détail d'un périmètre : établissements, organismes ou facultés (ordre de la configuration, sauf organismes par
  // nom), puis les laboratoires sans nœud de détail (périmètre composantes sans faculté)
  const detail = (groupe: string): Branche[] => {
    const enfants = ent.filter((n) => n.parent_code === groupe).map((n) => ({ ...feuille(n.node_code), enfants: labos(n.node_code) }));
    const sansDetail = (labosDe.get(groupe) ?? []).filter((c) => !(parentsDe.get(c) ?? []).some((p) => entCodes.has(p)));
    return [...enfants, ...sansDetail.map(feuille).sort(parLibelle)];
  };
  const groupes = noeuds.filter((n) => n.scale_code === GE);
  const ordre = (c: string) => (PERIMETRES.indexOf(c) < 0 ? 99 : PERIMETRES.indexOf(c));
  const out: Branche[] = [];
  if (groupes.length)
    out.push({
      code: GE,
      libelle: "Grand établissement",
      enfants: groupes
        .sort((a, b) => ordre(a.node_code) - ordre(b.node_code))
        .map((n) => ({ ...feuille(n.node_code), enfants: detail(n.node_code) })),
    });
  if (libelle.has(NOEUD_UA)) out.push({ code: UA, libelle: libelle.get(NOEUD_UA) ?? "Universités associées", enfants: detail(NOEUD_UA) });
  return out;
}

// Chemins de chaque code dans l'arbre (un laboratoire peut en avoir plusieurs)
export function chemins(racines: Branche[]): Map<string, string[][]> {
  const out = new Map<string, string[][]>();
  const visite = (b: Branche, chemin: string[]) => {
    const c = [...chemin, b.code];
    out.set(b.code, [...(out.get(b.code) ?? []), c]);
    for (const e of b.enfants) visite(e, c);
  };
  for (const r of racines) visite(r, []);
  return out;
}

function descendants(b: Branche, out = new Set<string>()): Set<string> {
  for (const e of b.enfants) {
    out.add(e.code);
    descendants(e, out);
  }
  return out;
}

export function trouver(racines: Branche[], code: string): Branche | undefined {
  for (const r of racines) {
    if (r.code === code) return r;
    const t = trouver(r.enfants, code);
    if (t) return t;
  }
  return undefined;
}

// Un nœud est coché s'il est choisi ou si l'un de ses ancêtres l'est (sur l'un de ses chemins)
export function coche(selection: Set<string>, code: string, ch: Map<string, string[][]>): boolean {
  return (ch.get(code) ?? [[code]]).some((c) => c.some((x) => selection.has(x)));
}

// Partiellement coché : pas coché, mais un descendant l'est
export function partiel(selection: Set<string>, b: Branche, ch: Map<string, string[][]>): boolean {
  if (coche(selection, b.code, ch)) return false;
  return [...descendants(b)].some((d) => selection.has(d));
}

// Cocher ou décocher un nœud, atteint par un chemin de l'arbre. Le choix reste exact : un nœud coché en entier compte
// toutes ses participations (y compris celles de l'établissement sans laboratoire) ; décocher un enfant remplace le
// parent choisi par ses autres enfants.
export function basculer(racines: Branche[], selection: Set<string>, chemin: string[]): Set<string> {
  const code = chemin[chemin.length - 1];
  const ch = chemins(racines);
  const sel = new Set(selection);
  const noeud = trouver(racines, code);
  if (!noeud) return sel;
  if (!coche(sel, code, ch)) {
    for (const d of descendants(noeud)) sel.delete(d);
    sel.add(code);
    return sel;
  }
  // Décocher : sur chaque chemin du nœud (un laboratoire peut être sous deux organismes), déplier l'ancêtre choisi
  // jusqu'au nœud
  for (const c of ch.get(code) ?? [chemin]) {
    let i = c.findIndex((x) => sel.has(x));
    if (i < 0 || i === c.length - 1) continue;
    for (; i < c.length - 1; i++) {
      const parent = trouver(racines, c[i]);
      sel.delete(c[i]);
      for (const e of parent?.enfants ?? []) if (e.code !== c[i + 1]) sel.add(e.code);
    }
  }
  sel.delete(code);
  for (const d of descendants(noeud)) sel.delete(d);
  return sel;
}

// Ordre stable de la sélection pour l'adresse : ordre de l'arbre
export function ordonner(racines: Branche[], selection: Set<string>): string[] {
  const out: string[] = [];
  const visite = (b: Branche) => {
    if (selection.has(b.code) && !out.includes(b.code)) out.push(b.code);
    b.enfants.forEach(visite);
  };
  racines.forEach(visite);
  for (const c of selection) if (!out.includes(c)) out.push(c);
  return out;
}

// Graphique des périmètres : vue de base (cinq barres) pour le grand établissement, avec ou sans les universités
// associées ; sinon le détail du seul périmètre choisi, ou les périmètres présents dans la sélection.
export type VueGraphique = { type: "base" } | { type: "groupe"; groupe: string } | { type: "groupes" };

export function groupesDe(code: string, noeuds: NoeudBrut[], liens: LienLabo[]): string[] {
  if (code === GE) return [...PERIMETRES];
  if (code === UA || code === NOEUD_UA) return [NOEUD_UA];
  const n = noeuds.find((x) => x.node_code === code);
  if (!n) return [];
  if (n.scale_code === GE) return [code];
  if (n.scale_code === "ENT") return n.parent_code ? [n.parent_code] : [];
  if (n.scale_code === "LABO") {
    const groupes = new Set([...PERIMETRES, NOEUD_UA]);
    return [...new Set(liens.filter((l) => l.labo_code === code && groupes.has(l.parent_code)).map((l) => l.parent_code))];
  }
  return [];
}

export function vueGraphique(perimetre: string[], noeuds: NoeudBrut[], liens: LienLabo[]): VueGraphique {
  if (perimetre.length > 0 && perimetre.every((c) => c === GE || c === UA)) return { type: "base" };
  const groupes = new Set(perimetre.flatMap((c) => groupesDe(c, noeuds, liens)));
  if (groupes.size === 1) return { type: "groupe", groupe: [...groupes][0] };
  return { type: "groupes" };
}

export const TITRES_GROUPE: Record<string, string> = {
  "GE-PERIMETRE-COMPOSANTES": "Projets du périmètre composantes, par faculté",
  "GE-ETABLISSEMENTS-COMPOSANTES": "Projets des établissements composantes, par établissement",
  "GE-ORGANISMES-PARTENAIRES": "Projets des organismes de recherche partenaires, par organisme",
  [NOEUD_UA]: "Projets des universités associées, par université",
};
export const TITRE_BASE = "Projets par périmètres institutionnels Paris-Saclay";

export function titreGraphique(v: VueGraphique): string {
  if (v.type === "groupe") return TITRES_GROUPE[v.groupe] ?? TITRE_BASE;
  if (v.type === "groupes") return "Projets de la sélection, par périmètre institutionnel";
  return TITRE_BASE;
}

// Libellé d'une sélection (ligne de source, exports, champ du menu)
export function libelleSelection(perimetre: string[], libelle: (c: string) => string | undefined): string {
  const p = new Set(perimetre);
  if (p.size === 1 && p.has(GE)) return "grand établissement";
  if (p.size === 2 && p.has(GE) && p.has(UA)) return "grand établissement et universités partenaires";
  const noms = perimetre.map((c) => (c === GE ? "grand établissement" : c === UA ? "universités associées" : (libelle(c) ?? c)));
  return noms.length > 3 ? `${noms.slice(0, 3).join(", ")} et ${noms.length - 3} autres` : noms.join(", ");
}

// Message à retenir du graphique des périmètres (sous-titre)
export function sousTitrePerimetres(v: { vuePerimetres: VueGraphique; noeuds: { cle: string; libelle: string; n_projets: number }[] }): string | undefined {
  const nf = (n: number) => new Intl.NumberFormat("fr-FR").format(n);
  const par = new Map(v.noeuds.map((n) => [n.cle, n]));
  if (v.vuePerimetres.type === "base") {
    const ge = par.get("GE");
    const pe = par.get("GE-PERIMETRE-COMPOSANTES");
    return ge && pe ? `Grand établissement : ${nf(ge.n_projets)} projets, dont ${nf(pe.n_projets)} dans le périmètre composantes` : undefined;
  }
  const premier = [...v.noeuds].filter((n) => !PERIMETRES.includes(n.cle) && n.cle !== NOEUD_UA).sort((a, b) => b.n_projets - a.n_projets)[0];
  return premier ? `${premier.libelle} en tête (${nf(premier.n_projets)} projets)` : undefined;
}
