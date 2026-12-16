// Barre de filtres commune (docs/tableau-de-bord.md, section 2) : lecture et écriture de l'adresse de la page.
// Module sans dépendance, testé par filtres.test.ts (node --test).
// Règle : une valeur inconnue est ignorée et signalée, jamais interprétée au plus proche.

export type Filtres = {
  perimetre: string[]; // échelles (GE, PE, ETAB, LABO) ou nœuds ; plusieurs laboratoires possibles
  debut: number | null;
  fin: number | null;
  financeur: string[];
  dispositif: string[];
  type: string[];
  role: string[];
  q: string;
  requete: string; // requête thématique versionnée (D-17, M3.7), code de config/requetes/ ; vide : aucune
  confiance: string; // "haute" : terme dans le titre ou les mots-clés ; vide : toutes
  // Filtres posés par un clic sur un graphique : thématique publiée par le financeur (valeur brute), thème OpenAlex
  // (identifiant T…), champ disciplinaire OpenAlex (nom anglais de la taxonomie)
  thematique: string;
  theme: string;
  champ: string;
  page: number;
  // Libellés lus en base pour l'affichage (hors adresse) : nom du thème OpenAlex
  libelles?: { theme?: string };
};

export type Options = {
  perimetres: Set<string>;
  financeurs: Set<string>;
  dispositifs: Set<string>;
  types: Set<string>;
  requetes?: Set<string>; // codes des requêtes versionnées ; absent : aucune admise
};

export const PARAMETRES = ["perimetre", "debut", "fin", "financeur", "dispositif", "type", "role", "q", "requete", "confiance", "thematique", "theme", "champ", "page"] as const;

export const CONFIANCES_ADMISES = new Set(["haute"]);

// Rôle d'une participation du périmètre : valeur dans l'adresse -> valeur en base
export const ROLES: Record<string, string> = {
  coordinateur: "coordinateur",
  partenaire: "partenaire",
  entite_affiliee: "entité affiliée",
  partenaire_associe: "partenaire associé",
};

export const ANNEE_MIN = 2010; // D-05
export const ANNEE_MAX = 2035;

export const DEFAUTS: Filtres = {
  perimetre: ["GE"],
  debut: ANNEE_MIN,
  fin: null,
  financeur: [],
  dispositif: [],
  type: [],
  role: [],
  q: "",
  requete: "",
  confiance: "",
  thematique: "",
  theme: "",
  champ: "",
  page: 1,
};

type Brut = Record<string, string | string[] | undefined>;

function premier(v: string | string[] | undefined): string {
  if (Array.isArray(v)) return v.find((x) => x.trim() !== "") ?? "";
  return (v ?? "").trim();
}

// Plusieurs valeurs : séparées par des virgules, ou paramètre répété
function liste(v: string | string[] | undefined): string[] {
  const vals = (Array.isArray(v) ? v : [v ?? ""]).flatMap((x) => x.split(","));
  return [...new Set(vals.map((x) => x.trim()).filter((x) => x !== ""))];
}

function annee(v: string, nom: string, ignores: string[]): number | null | undefined {
  if (v === "") return undefined;
  if (!/^\d{4}$/.test(v)) {
    ignores.push(`${nom} « ${v} »`);
    return undefined;
  }
  const n = Number(v);
  if (n < ANNEE_MIN || n > ANNEE_MAX) {
    ignores.push(`${nom} ${v} (hors de ${ANNEE_MIN} à ${ANNEE_MAX})`);
    return undefined;
  }
  return n;
}

function garder(vals: string[], admis: Set<string> | Record<string, string>, nom: string, ignores: string[]): string[] {
  const ok = (x: string) => (admis instanceof Set ? admis.has(x) : Object.hasOwn(admis, x));
  for (const x of vals.filter((x) => !ok(x))) ignores.push(`${nom} « ${x} »`);
  return vals.filter(ok);
}

export function lireFiltres(brut: Brut, options: Options): { filtres: Filtres; ignores: string[] } {
  const ignores: string[] = [];
  const f: Filtres = { ...DEFAUTS };

  const p = garder(liste(brut.perimetre), options.perimetres, "périmètre", ignores);
  if (p.length) f.perimetre = p;

  const d = annee(premier(brut.debut), "début", ignores);
  if (d !== undefined) f.debut = d;
  const fi = annee(premier(brut.fin), "fin", ignores);
  if (fi !== undefined) f.fin = fi;
  if (f.debut !== null && f.fin !== null && f.debut > f.fin) {
    ignores.push(`période ${f.debut} à ${f.fin} (début après la fin)`);
    f.fin = null;
  }

  f.financeur = garder(liste(brut.financeur), options.financeurs, "financeur", ignores);
  f.dispositif = garder(liste(brut.dispositif), options.dispositifs, "dispositif", ignores);
  f.type = garder(liste(brut.type), options.types, "type", ignores);
  f.role = garder(liste(brut.role), ROLES, "rôle", ignores);

  f.q = premier(brut.q).slice(0, 200);

  const rq = premier(brut.requete);
  if (rq !== "") {
    if (options.requetes?.has(rq)) f.requete = rq;
    else ignores.push(`requête « ${rq} »`);
  }
  const cf = premier(brut.confiance);
  if (cf !== "") {
    if (CONFIANCES_ADMISES.has(cf) && f.requete) f.confiance = cf;
    else ignores.push(`confiance « ${cf} »`);
  }

  const th = premier(brut.thematique);
  if (th !== "") {
    if (th.length <= 300) f.thematique = th;
    else ignores.push("thématique trop longue");
  }
  const te = premier(brut.theme);
  if (te !== "") {
    if (/^T\d{1,7}$/.test(te)) f.theme = te;
    else ignores.push(`thème « ${te} »`);
  }
  const ch = premier(brut.champ);
  if (ch !== "") {
    if (/^[A-Za-z ,&-]{2,80}$/.test(ch)) f.champ = ch;
    else ignores.push(`champ « ${ch} »`);
  }

  const pg = premier(brut.page);
  if (pg !== "") {
    if (/^\d{1,4}$/.test(pg) && Number(pg) >= 1) f.page = Number(pg);
    else ignores.push(`page « ${pg} »`);
  }
  return { filtres: f, ignores };
}

// Adresse : seules les valeurs différentes des défauts sont écrites, dans un ordre stable
export function versQuery(f: Partial<Filtres>, sansPage = true): string {
  const g: Filtres = { ...DEFAUTS, ...f };
  const out = new URLSearchParams();
  if (g.perimetre.join(",") !== DEFAUTS.perimetre.join(",")) out.set("perimetre", g.perimetre.join(","));
  if (g.debut !== DEFAUTS.debut) out.set("debut", g.debut === null ? "" : String(g.debut));
  if (g.fin !== null) out.set("fin", String(g.fin));
  if (g.financeur.length) out.set("financeur", g.financeur.join(","));
  if (g.dispositif.length) out.set("dispositif", g.dispositif.join(","));
  if (g.type.length) out.set("type", g.type.join(","));
  if (g.role.length) out.set("role", g.role.join(","));
  if (g.q) out.set("q", g.q);
  if (g.requete) out.set("requete", g.requete);
  if (g.requete && g.confiance) out.set("confiance", g.confiance);
  if (g.thematique) out.set("thematique", g.thematique);
  if (g.theme) out.set("theme", g.theme);
  if (g.champ) out.set("champ", g.champ);
  if (!sansPage && g.page > 1) out.set("page", String(g.page));
  const s = out.toString();
  return s ? `?${s}` : "";
}

export function avec(f: Filtres, change: Partial<Filtres>): string {
  return versQuery({ ...f, ...change, page: 1 });
}

// Le « périmètre à 14 » (D-27) ne s'affiche que pour le grand établissement entier
export const estGrandEtablissement = (f: Filtres) => f.perimetre.length === 1 && f.perimetre[0] === "GE";

// Niveau montré par le graphique « Projets par ensemble du périmètre » (D-41) : les ensembles du grand
// établissement par défaut ; les facultés quand l'Université Paris-Saclay (PE) est choisie ; les
// établissements-composantes quand ce niveau est choisi. Lu sur les codes des nœuds (préfixes PE-, ETAB-).
export type NiveauEnsembles = "GE" | "PE" | "ETAB";
export function niveauEnsembles(f: Filtres): NiveauEnsembles {
  const p = f.perimetre;
  const dans = (scale: string, noeudGe: string) =>
    p.length > 0 && p.every((c) => c === scale || c.startsWith(`${scale}-`) || c === noeudGe);
  if (dans("PE", "GE-COMPOSANTES-PE")) return "PE";
  if (dans("ETAB", "GE-ETAB-COMPOSANTES")) return "ETAB";
  return "GE";
}

export function estDefaut(f: Filtres): boolean {
  return versQuery(f) === "";
}

// Même nettoyage que la vue d'ensemble : « CE16 : 2015 - 2026 - Neurosciences…* » devient « CE16 · Neurosciences… »
export function libelleThematique(brut: string): string {
  return brut
    .trim()
    .replace(/[*\s]+$/, "")
    .replace(/^(\S+) : \d{4}( - \d{4})? - /, "$1 · ");
}
