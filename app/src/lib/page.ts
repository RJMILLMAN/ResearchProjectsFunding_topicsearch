// Chargement commun aux pages du parcours : options de la barre (lues en base, en cache) puis filtres de l'adresse.
import { BaseIndisponible } from "./db";
import { lireFiltres, type Filtres } from "./filtres";
import { optionsAffichage, versOptions, type OptionsAffichage } from "./requetes";

export type SearchParams = Promise<Record<string, string | string[] | undefined>>;

export type Contexte =
  | { ok: true; options: OptionsAffichage; filtres: Filtres; ignores: string[] }
  | { ok: false; raison: string };

export function raisonIndisponible(e: unknown): string {
  if (e instanceof BaseIndisponible && e.raison === "non_configuree")
    return "Le tableau de bord attend la connexion de l'application à la base.";
  return "La base ne répond pas pour le moment ; réessayez dans quelques minutes.";
}

export async function contexte(searchParams: SearchParams): Promise<Contexte> {
  // L'adresse est lue avant la base : la page reste dynamique même si la base ne répond pas
  // (sinon Next la pré-rend comme page statique, sans ses filtres).
  const brut = await searchParams;
  try {
    const options = await optionsAffichage();
    const { filtres, ignores } = lireFiltres(brut, versOptions(options));
    return { ok: true, options, filtres, ignores };
  } catch (e) {
    return { ok: false, raison: raisonIndisponible(e) };
  }
}

export const meur = (x: number | null | undefined) =>
  x == null ? "non publié" : `${new Intl.NumberFormat("fr-FR", { maximumFractionDigits: 1, minimumFractionDigits: 1 }).format(x / 1e6)} M€`;

export const eur = (x: number | null | undefined) =>
  x == null ? "non publiée" : `${new Intl.NumberFormat("fr-FR", { maximumFractionDigits: 0 }).format(x)} €`;

export const pct = (n: number, d: number) =>
  d === 0 ? "0 %" : `${new Intl.NumberFormat("fr-FR", { maximumFractionDigits: 0 }).format((100 * n) / d)} %`;

export const pluriel = (n: number, mot: string, motPluriel = `${mot}s`) =>
  `${new Intl.NumberFormat("fr-FR").format(n)} ${n > 1 ? motPluriel : mot}`;
