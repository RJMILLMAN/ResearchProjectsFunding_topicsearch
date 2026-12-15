// Export CSV de la liste filtrée (séparateur point-virgule, UTF-8 avec BOM pour les tableurs).
import { BaseIndisponible } from "@/lib/db";
import { lireFiltres } from "@/lib/filtres";
import { EXPORT_MAX, listeExport, optionsAffichage, versOptions } from "@/lib/requetes";

const champ = (v: unknown) => {
  const s = v == null ? "" : String(v);
  return /[";\n\r]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
};

export async function GET(req: Request) {
  try {
    const params = Object.fromEntries(new URL(req.url).searchParams);
    const { filtres } = lireFiltres(params, versOptions(await optionsAffichage()));
    const lignes = await listeExport(filtres);
    const entete = ["projet", "acronyme", "titre", "financeur", "dispositif", "code_dispositif", "type", "annee_appel", "role_perimetre", "aide_recue_perimetre_eur"];
    const corps = lignes.map((p) =>
      [p.project_id, p.acronym, p.title, p.funder_id, p.dispositif, p.dispositif_code, p.instrument_detail, p.call_year, p.roles, p.aide_recue]
        .map(champ)
        .join(";"),
    );
    const note = lignes.length >= EXPORT_MAX ? [`# liste tronquée à ${EXPORT_MAX} lignes`] : [];
    const csv = "﻿" + [entete.join(";"), ...corps, ...note].join("\r\n") + "\r\n";
    return new Response(csv, {
      headers: {
        "content-type": "text/csv; charset=utf-8",
        "content-disposition": 'attachment; filename="projets-finances.csv"',
        "cache-control": "public, max-age=0, s-maxage=3600",
      },
    });
  } catch (e) {
    const msg = e instanceof BaseIndisponible ? e.message : "Erreur";
    return new Response(msg, { status: 503 });
  }
}
