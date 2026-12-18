// Chargement commun aux pages du parcours : options de la barre (lues en base, en cache) puis filtres de l'adresse.
import { BaseIndisponible } from "./db";
import { lireFiltres, type Filtres } from "./filtres";
import { completerLibelles, optionsAffichage, versOptions, type OptionsAffichage } from "./requetes";
import { montant } from "./montants";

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
    const lu = lireFiltres(brut, versOptions(options));
    const filtres = await completerLibelles(lu.filtres);
    return { ok: true, options, filtres, ignores: lu.ignores };
  } catch (e) {
    return { ok: false, raison: raisonIndisponible(e) };
  }
}

// Montants : « 0 € », euros sous 0,5 M€, millions au-delà (lib/montants.ts, demande du porteur du 18/12/2026)
export const meur = (x: number | null | undefined) => montant(x, { absent: "non publié", decimaleFixe: true });

export const eur = (x: number | null | undefined) =>
  x == null ? "non publiée" : `${new Intl.NumberFormat("fr-FR", { maximumFractionDigits: 0 }).format(x)} €`;

// Une décimale sous 10 % (177 projets sur 4 542 : « 3,9 % », comme dans docs/perimetres.md), entier au-delà
export const pct = (n: number, d: number) => {
  if (d === 0) return "0 %";
  const v = (100 * n) / d;
  return `${new Intl.NumberFormat("fr-FR", { maximumFractionDigits: v < 10 ? 1 : 0 }).format(v)} %`;
};

export const pluriel = (n: number, mot: string, motPluriel = `${mot}s`) =>
  `${new Intl.NumberFormat("fr-FR").format(n)} ${n > 1 ? motPluriel : mot}`;
