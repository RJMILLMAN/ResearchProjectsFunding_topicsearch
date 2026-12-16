// Assistant de l'application (D-34) : une question en langage courant devient des filtres de l'adresse de la page.
// Le modèle (ILaaS, S66, API compatible OpenAI) ne lit ni n'écrit dans la base et ne donne aucun chiffre : il
// propose des filtres, que lireFiltres contrôle comme une adresse tapée à la main (valeur inconnue écartée et
// signalée). Les chiffres sont ceux de la vue filtrée du tableau de bord.
// Clé : variable ILAAS_API_KEY (secret Vercel créé par le porteur), jamais affichée ni journalisée.
import { createHash } from "node:crypto";
import { ANNEE_MAX, ANNEE_MIN, ROLES, lireFiltres, versQuery, type Filtres } from "./filtres";
import type { OptionsAffichage } from "./requetes";
import { versOptions } from "./requetes";

export const URL_ILAAS = process.env.ILAAS_URL ?? "https://llm.aristote.education/v1";
// Modèle choisi parmi ceux que la clé ouvre (liste par /v1/models) ; réglable sans redéploiement du code
export const MODELE = process.env.ILAAS_MODELE ?? "mistral-small-4-119b";
// Usage limité à un utilisateur pour l'instant (D-34) : même plafond par adresse et pour le total du jour
export const QUOTA_JOUR = Math.max(1, Number(process.env.ASSISTANT_QUOTA_JOUR ?? 30) || 30);
export const LONGUEUR_MAX = 400;

export const assistantConfigure = () => Boolean(process.env.ILAAS_API_KEY);

// Empreinte du jour : condensat de l'adresse IP, du jour et d'un sel tiré de la clé. L'adresse n'est jamais stockée.
export function empreinte(ip: string, jour = new Date().toISOString().slice(0, 10)): string {
  const sel = createHash("sha256").update(`rpf-assistant|${process.env.ILAAS_API_KEY ?? ""}`).digest("hex");
  return createHash("sha256").update(`${sel}|${jour}|${ip}`).digest("hex").slice(0, 32);
}

export type Proposition = {
  q?: string;
  perimetre?: string[];
  debut?: number | null;
  fin?: number | null;
  financeur?: string[];
  dispositif?: string[];
  type?: string[];
  role?: string[];
  explication?: string;
};

export type Reponse = { query: string; filtres: Filtres; ignores: string[]; explication: string };

// Consignes et valeurs admises, construites à partir des options de la base (mêmes listes que le formulaire)
export function consignes(o: OptionsAffichage): string {
  const liste = (xs: string[]) => xs.join("\n");
  const noeuds = o.noeuds.filter((n) => n.scale_code !== "LABO").map((n) => `${n.node_code} : ${n.label} (${n.scale_label})`);
  const labos = o.noeuds.filter((n) => n.scale_code === "LABO").map((n) => `${n.node_code} : ${n.label}`);
  const programmes = o.dispositifs.filter((d) => d.niveau === "programme").map((d) => `${d.id} : ${d.label}`);
  const dispositifs = o.dispositifs.filter((d) => d.niveau !== "programme").map((d) => `${d.id} : ${d.label} (${d.code})`);
  return `Tu aides à explorer un tableau de bord des projets de recherche financés (ANR depuis 2010, Commission européenne depuis 2014) auxquels participent les laboratoires et établissements de l'Université Paris-Saclay.
Tu ne réponds jamais par des chiffres ou des noms de projets : tu traduis la question en filtres du tableau de bord, qui affichera lui-même les chiffres.
Réponds uniquement par un objet JSON avec ces clés, toutes facultatives :
- "q" : mots à chercher dans les titres, résumés et mots-clés (français ou anglais), entre guillemets pour une expression exacte ; vide si la question porte seulement sur un périmètre, une période ou un financeur.
- "perimetre" : liste de codes. "GE" pour tout le grand établissement (par défaut). Laboratoires : un ou plusieurs codes LABO-…. Autres ensembles : un code de la liste.
- "debut", "fin" : années d'appel entre ${ANNEE_MIN} et ${ANNEE_MAX}.
- "financeur" : liste d'identifiants de financeurs.
- "dispositif" : liste d'identifiants de dispositifs ou de programmes.
- "type" : liste de types de projet.
- "role" : liste parmi ${Object.keys(ROLES).join(", ")} (rôle du périmètre dans le projet).
- "explication" : une phrase en français qui dit quels filtres tu as choisis et pourquoi ; si une partie de la question ne peut pas devenir un filtre (par exemple un nom de personne ou un montant), dis-le.
N'utilise que les codes des listes ci-dessous. Si tu n'es pas sûr d'un code, ne le mets pas et dis-le dans l'explication. Ne donne jamais de nom de personne.

Financeurs :
${liste(o.financeurs.map((f) => `${f.funder_id} : ${f.name}`))}

Ensembles du périmètre :
${liste(noeuds)}

Laboratoires :
${liste(labos)}

Programmes :
${liste(programmes)}

Dispositifs :
${liste(dispositifs)}

Types de projet :
${liste(o.types)}`;
}

// Premier objet JSON du texte (certains modèles l'entourent de texte ou d'un bloc de code)
export function lireJson(texte: string): Proposition | null {
  const debut = texte.indexOf("{");
  const fin = texte.lastIndexOf("}");
  if (debut < 0 || fin <= debut) return null;
  try {
    const v = JSON.parse(texte.slice(debut, fin + 1));
    return v && typeof v === "object" && !Array.isArray(v) ? (v as Proposition) : null;
  } catch {
    return null;
  }
}

const tableau = (v: unknown): string[] =>
  (Array.isArray(v) ? v : typeof v === "string" && v ? [v] : []).map((x) => String(x).trim()).filter(Boolean);
const an = (v: unknown) => (v === null || v === undefined || v === "" ? "" : String(v).trim());

// La proposition du modèle passe par le même contrôle qu'une adresse tapée à la main
export function versReponse(p: Proposition, o: OptionsAffichage): Reponse {
  const brut: Record<string, string> = {
    q: typeof p.q === "string" ? p.q.slice(0, 200) : "",
    perimetre: tableau(p.perimetre).join(","),
    debut: an(p.debut),
    fin: an(p.fin),
    financeur: tableau(p.financeur).join(","),
    dispositif: tableau(p.dispositif).join(","),
    type: tableau(p.type).join(","),
    role: tableau(p.role).join(","),
  };
  const { filtres, ignores } = lireFiltres(brut, versOptions(o));
  const explication = typeof p.explication === "string" ? p.explication.slice(0, 600) : "";
  return { query: versQuery(filtres), filtres, ignores, explication };
}

export class ErreurAssistant extends Error {
  constructor(public readonly raison: "non_configure" | "quota" | "modele" | "reponse") {
    super(raison);
  }
}

// Appel du modèle : réponse courte, température basse, sortie JSON
export async function demander(question: string, o: OptionsAffichage): Promise<Proposition> {
  const cle = process.env.ILAAS_API_KEY;
  if (!cle) throw new ErreurAssistant("non_configure");
  let r: Response;
  try {
    r = await fetch(`${URL_ILAAS}/chat/completions`, {
      method: "POST",
      headers: { "Content-Type": "application/json", Authorization: `Bearer ${cle}` },
      body: JSON.stringify({
        model: MODELE,
        temperature: 0.1,
        max_tokens: 400,
        response_format: { type: "json_object" },
        messages: [
          { role: "system", content: consignes(o) },
          { role: "user", content: question },
        ],
      }),
      signal: AbortSignal.timeout(45_000),
    });
  } catch {
    throw new ErreurAssistant("modele");
  }
  if (r.status === 429) throw new ErreurAssistant("quota");
  if (!r.ok) {
    console.error("Assistant : réponse ILaaS", r.status);
    throw new ErreurAssistant("modele");
  }
  const j = (await r.json().catch(() => null)) as { choices?: { message?: { content?: string } }[] } | null;
  const p = lireJson(j?.choices?.[0]?.message?.content ?? "");
  if (!p) throw new ErreurAssistant("reponse");
  return p;
}
