// Requêtes thématiques versionnées (D-17, M3.7) : codes, libellés et empreintes, générés depuis config/requetes/*.yaml
// par scripts/render_requetes_app.py (contrôlé par la CI). Les projets de chaque requête sont calculés par le pipeline
// (rpf requetes appliquer) avec les règles du rapport de couverture : termes du titre cherchés dans le titre et les
// mots-clés, expressions du résumé dans le résumé, mot entier ou expression exacte, sans casse. Confiance haute : au
// moins un terme dans le titre ou les mots-clés.
import donnees from "./requetes-versionnees.json" with { type: "json" };

export type Bloc = { code: string; libelle: string; cercle: string; termes_titre: string[]; termes_resume: string[] };
export type RequeteVersionnee = { code: string; libelle: string; empreinte: string; blocs: Bloc[] };

export const REQUETES: RequeteVersionnee[] = donnees as RequeteVersionnee[];

export const CONFIANCES: Record<string, string> = { haute: "Confiance haute (terme dans le titre ou les mots-clés)" };

export function requete(code: string): RequeteVersionnee | undefined {
  return REQUETES.find((r) => r.code === code);
}

// Libellé de la requête appliquée, pour l'en-tête des pages, les sources des graphiques et les exports
export function libelleRequete(code: string, confiance: string): string | null {
  const r = requete(code);
  if (!r) return null;
  return `${r.libelle} (requête versionnée${confiance === "haute" ? ", confiance haute" : ", toutes confiances"})`;
}
