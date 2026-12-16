// Assistant (D-34) : POST { question, page } -> filtres de l'adresse proposés par le modèle, contrôlés, et adresse
// de la vue. Plafond de questions par jour et par empreinte d'adresse IP, et pour le total du jour (migration 0008).
import { NextResponse, type NextRequest } from "next/server";
import { ErreurAssistant, LONGUEUR_MAX, QUOTA_JOUR, assistantConfigure, demander, empreinte, versReponse } from "@/lib/assistant";
import { BaseIndisponible, compterQuestion } from "@/lib/db";
import { optionsAffichage } from "@/lib/requetes";

export const dynamic = "force-dynamic";
export const maxDuration = 60;

const PAGES = new Set(["/", "/projets", "/dispositifs"]);

const MESSAGES: Record<string, [number, string]> = {
  non_configure: [503, "L'assistant n'est pas encore branché sur le service de modèles."],
  quota: [429, `Limite du jour atteinte (${QUOTA_JOUR} questions). Le formulaire reste disponible.`],
  modele: [502, "Le service de modèles ne répond pas pour le moment. Réessayez plus tard ou utilisez le formulaire."],
  reponse: [502, "La réponse du modèle n'a pas pu être lue. Reformulez la question ou utilisez le formulaire."],
  base: [503, "La base ne répond pas pour le moment."],
  question: [400, `Posez une question de 3 à ${LONGUEUR_MAX} caractères.`],
};

const erreur = (raison: string) => {
  const [statut, message] = MESSAGES[raison];
  return NextResponse.json({ erreur: message }, { status: statut });
};

export async function POST(req: NextRequest) {
  if (!assistantConfigure()) return erreur("non_configure");
  const corps = (await req.json().catch(() => null)) as { question?: unknown; page?: unknown } | null;
  const question = typeof corps?.question === "string" ? corps.question.trim() : "";
  if (question.length < 3 || question.length > LONGUEUR_MAX) return erreur("question");
  const page = typeof corps?.page === "string" && PAGES.has(corps.page) ? corps.page : "/";

  const ip = (req.headers.get("x-forwarded-for") ?? "").split(",")[0].trim() || req.headers.get("x-real-ip") || "inconnue";
  try {
    const n = await compterQuestion(empreinte(ip), QUOTA_JOUR);
    if (n > QUOTA_JOUR) return erreur("quota");
    if ((await compterQuestion("*", QUOTA_JOUR)) > QUOTA_JOUR) return erreur("quota");
    const options = await optionsAffichage();
    const r = versReponse(await demander(question, options), options);
    return NextResponse.json({
      adresse: `${page}${r.query}`,
      explication: r.explication,
      resume: r.resume,
      ignores: r.ignores,
      restantes: Math.max(0, QUOTA_JOUR - n),
    });
  } catch (e) {
    if (e instanceof ErreurAssistant) return erreur(e.raison);
    if (e instanceof BaseIndisponible) return erreur("base");
    console.error("Assistant : erreur inattendue");
    return erreur("modele");
  }
}

// Disponibilité, pour l'affichage du composant (aucune information sur la clé)
export async function GET() {
  return NextResponse.json({ disponible: assistantConfigure(), quota: QUOTA_JOUR });
}
