// Recherche avancée (demande du porteur du 18/12/2026) : des lignes « opérateur, champ, termes », appliquées avec les
// règles des requêtes thématiques versionnées (rpf.rapport.appliquer) : mot entier ou expression exacte, sans casse.
// Une requête versionnée se lit donc ligne à ligne dans ce formulaire, et donne les mêmes projets.
// Module sans dépendance, testé par avancee.test.ts (node --test).

export type Operateur = "ET" | "OU" | "SAUF";
export type Champ = "tous" | "titre" | "mots" | "titre_mots" | "resume";
export type LigneAvancee = { o: Operateur; c: Champ; t: string; libelle?: string };

export const OPERATEURS: { value: Operateur; label: string }[] = [
  { value: "ET", label: "ET" },
  { value: "OU", label: "OU" },
  { value: "SAUF", label: "SAUF" },
];

export const CHAMPS: { value: Champ; label: string }[] = [
  { value: "tous", label: "Tous les champs" },
  { value: "titre", label: "Titre" },
  { value: "mots", label: "Mots-clés" },
  { value: "titre_mots", label: "Titre ou mots-clés" },
  { value: "resume", label: "Résumé" },
];

export const LIMITES = { lignes: 30, termesParLigne: 500, longueurTerme: 200 };

const OPS = new Set<string>(OPERATEURS.map((o) => o.value));
const CHS = new Set<string>(CHAMPS.map((c) => c.value));

// Termes d'une ligne : variantes séparées par OR (ou OU) ; une variante entre guillemets ou de plusieurs mots est
// cherchée telle quelle ; un astérisque final accepte toutes les terminaisons.
export type Terme = { texte: string; prefixe: boolean };

export function termes(t: string): Terme[] {
  const out: Terme[] = [];
  const morceaux = t.match(/"[^"]*"|[^\s"]+/g) ?? [];
  let courant: string[] = [];
  const pousser = () => {
    const brut = courant.join(" ").trim();
    courant = [];
    if (!brut) return;
    const prefixe = brut.endsWith("*") && !brut.startsWith('"');
    const texte = brut.replace(/^"|"$/g, "").replace(/\*+$/, "").trim().toLowerCase();
    if (texte) out.push({ texte, prefixe });
  };
  for (const m of morceaux) {
    if (m === "OR" || m === "OU") pousser();
    else courant.push(m);
  }
  pousser();
  return out;
}

const echapper = (s: string) => s.replace(/[.^$|()[\]{}*+?\\]/g, "\\$&");

// Motif PostgreSQL (opérateur ~ sur un texte mis en minuscules) : bornes de mot comme \w en Python
export function motif(ts: Terme[]): string {
  const parts = ts.map((x) => echapper(x.texte) + (x.prefixe ? "[[:alnum:]_]*" : ""));
  return `(?<![[:alnum:]_])(?:${parts.join("|")})(?![[:alnum:]_])`;
}

// Lignes valides, ou erreur lisible ; la première ligne n'a pas d'opérateur
export function valider(lignes: unknown): { lignes: LigneAvancee[]; erreur?: string } {
  if (!Array.isArray(lignes)) return { lignes: [], erreur: "format inconnu" };
  const out: LigneAvancee[] = [];
  for (const l of lignes.slice(0, LIMITES.lignes + 1)) {
    if (!l || typeof l !== "object") return { lignes: [], erreur: "ligne illisible" };
    const { o, c, t } = l as Record<string, unknown>;
    if (typeof t !== "string" || !t.trim()) continue;
    if (!CHS.has(String(c))) return { lignes: [], erreur: `champ « ${String(c)} »` };
    if (out.length > 0 && !OPS.has(String(o))) return { lignes: [], erreur: `opérateur « ${String(o)} »` };
    const ts = termes(t);
    if (!ts.length) continue;
    if (ts.length > LIMITES.termesParLigne) return { lignes: [], erreur: `plus de ${LIMITES.termesParLigne} termes sur une ligne` };
    if (ts.some((x) => x.texte.length > LIMITES.longueurTerme)) return { lignes: [], erreur: "terme trop long" };
    out.push({ o: (out.length ? o : "ET") as Operateur, c: c as Champ, t: t.trim() });
  }
  if (out.length > LIMITES.lignes) return { lignes: [], erreur: `plus de ${LIMITES.lignes} lignes` };
  return { lignes: out };
}

// Textes des projets, mis en minuscules une seule fois (CTE matérialisée de requetes.ts)
const COLONNES: Record<Champ, string[]> = {
  tous: ["t", "k", "r"],
  titre: ["t"],
  mots: ["k"],
  titre_mots: ["t", "k"],
  resume: ["r"],
};

// Expression SQL : seuls des fragments fixes et des indices entiers y figurent ; les motifs passent en paramètre
// ($1, tableau). Lecture de gauche à droite : ((l1 op2 l2) op3 l3)…
export function expression(lignes: LigneAvancee[]): { sql: string; motifs: string[] } {
  const motifs: string[] = [];
  let sql = "";
  for (const l of lignes) {
    motifs.push(motif(termes(l.t)));
    const i = motifs.length;
    const test = `(${COLONNES[l.c].map((col) => `coalesce(${col}, '') ~ ($1::text[])[${i}]`).join(" or ")})`;
    if (!sql) sql = test;
    else if (l.o === "OU") sql = `(${sql} or ${test})`;
    else if (l.o === "SAUF") sql = `(${sql} and not ${test})`;
    else sql = `(${sql} and ${test})`;
  }
  return { sql: sql || "false", motifs };
}

// Lignes d'une requête versionnée : pour chaque bloc, les termes du titre dans « Titre ou mots-clés », puis les
// expressions du résumé dans « Résumé », reliés par OU ; confiance haute : lignes du titre seulement
type Bloc = { libelle: string; termes_titre: string[]; termes_resume: string[] };
const citer = (x: string) => (/\s/.test(x) || x.includes("*") ? `"${x}"` : x);

export function lignesDeRequete(blocs: Bloc[], confianceHaute = false): LigneAvancee[] {
  const out: LigneAvancee[] = [];
  for (const b of blocs) {
    const parties: [Champ, string[], string][] = [["titre_mots", b.termes_titre, "titre et mots-clés"]];
    if (!confianceHaute) parties.push(["resume", b.termes_resume, "résumé"]);
    for (const [c, ts, ou] of parties) {
      if (!ts.length) continue;
      out.push({ o: out.length ? "OU" : "ET", c, t: ts.map(citer).join(" OR "), libelle: `${b.libelle}, ${ou}` });
    }
  }
  return out;
}

// Adresse : JSON compact des lignes (sans libellés) ; au-delà de quelques milliers de caractères, la page le compresse
export const sansLibelles = (lignes: LigneAvancee[]) => lignes.map(({ o, c, t }) => ({ o, c, t }));
export const memeLignes = (a: LigneAvancee[], b: LigneAvancee[]) =>
  JSON.stringify(sansLibelles(a)) === JSON.stringify(sansLibelles(b));

// Libellé court pour la ligne de source et les exports
export function libelleAvancee(lignes: LigneAvancee[]): string {
  const nom = Object.fromEntries(CHAMPS.map((c) => [c.value, c.label.toLowerCase()]));
  const txt = lignes
    .map((l, i) => `${i ? `${l.o} ` : ""}${nom[l.c]} : ${l.t.length > 60 ? `${l.t.slice(0, 57)}…` : l.t}`)
    .join(" ");
  return `recherche avancée (${txt.length > 240 ? `${txt.slice(0, 237)}…` : txt})`;
}
