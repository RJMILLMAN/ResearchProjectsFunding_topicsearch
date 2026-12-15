// Accès à la base en lecture seule (M3.1, docs/tableau-de-bord.md, section 7).
// Rôle rpf_app_lecture : SELECT sur les vues app_* seulement, transactions en lecture seule, 15 s par requête.
// La chaîne de connexion (DATABASE_URL_LECTURE) n'est jamais affichée ni journalisée : seuls le code d'erreur
// et un message générique sortent d'ici.
import { Pool } from "pg";

export class BaseIndisponible extends Error {
  constructor(public readonly raison: "non_configuree" | "erreur") {
    super(raison === "non_configuree" ? "Base non configurée" : "Base momentanément indisponible");
  }
}

let pool: Pool | null = null;

function lePool(): Pool {
  const url = process.env.DATABASE_URL_LECTURE;
  if (!url) throw new BaseIndisponible("non_configuree");
  if (!pool) {
    pool = new Pool({ connectionString: url, max: 3, idleTimeoutMillis: 10_000, connectionTimeoutMillis: 10_000 });
    pool.on("error", (e: Error & { code?: string }) => console.error("Base : connexion perdue", e.code ?? ""));
  }
  return pool;
}

export function baseConfiguree(): boolean {
  return Boolean(process.env.DATABASE_URL_LECTURE);
}

// Requête paramétrée seulement : aucune valeur venue de l'adresse n'est concaténée au SQL.
export async function requete<T>(sql: string, params: unknown[] = []): Promise<T[]> {
  try {
    const r = await lePool().query(sql, params);
    return r.rows as T[];
  } catch (e) {
    if (e instanceof BaseIndisponible) throw e;
    const code = (e as { code?: string }).code ?? "inconnu";
    console.error("Base : requête en échec, code", code);
    throw new BaseIndisponible("erreur");
  }
}
