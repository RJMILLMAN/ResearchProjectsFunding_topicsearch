// Routes d'export du rapport de la sélection (PowerPoint, Excel) : mêmes filtres que la page, lus dans l'adresse.
import { BaseIndisponible } from "@/lib/db";
import { lireFiltres } from "@/lib/filtres";
import { construireRapport, type Rapport } from "@/lib/rapport";
import { optionsAffichage, completerLibelles, versOptions } from "@/lib/requetes";

export async function exporterRapport(
  req: Request,
  fabriquer: (r: Rapport, origine: string) => Promise<Buffer>,
  type: string,
  extension: string,
): Promise<Response> {
  try {
    const url = new URL(req.url);
    const options = await optionsAffichage();
    const filtres = await completerLibelles(lireFiltres(Object.fromEntries(url.searchParams), versOptions(options)).filtres);
    const rapport = await construireRapport(filtres, options);
    const corps = await fabriquer(rapport, url.origin);
    const jour = new Date().toISOString().slice(0, 10);
    return new Response(new Uint8Array(corps), {
      headers: {
        "content-type": type,
        "content-disposition": `attachment; filename="projets-finances-upsaclay-${jour}.${extension}"`,
        "cache-control": "private, max-age=0",
      },
    });
  } catch (e) {
    console.error("Export du rapport en échec :", e instanceof Error ? e.message : "erreur inconnue");
    const msg = e instanceof BaseIndisponible ? "La base ne répond pas pour le moment ; réessayez dans quelques minutes." : "L'export a échoué.";
    return new Response(msg, { status: 503, headers: { "content-type": "text/plain; charset=utf-8" } });
  }
}
