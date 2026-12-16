import referentiels from "../../data/referentiels.json";

export type Dispositif = {
  code: string;
  libelle: string;
  projets: number | null;
  debut: number | null;
  fin: number | null;
  niveau: string;
};

export type Programme = { id: string; libelle: string; programme: string; dispositifs: Dispositif[] };
export type Source = { id: string; nom: string; producteur: string; licence: string; url: string; role: string; court: string };
export type Financeur = { code: string; nom: string; type: string | null };
export type CouvertureFinanceur = { nom: string; type: string | null; presence: string; note: string };
export type Couverture = { financeurs: CouvertureFinanceur[]; autres: { libelle: string; note: string }[] };

export const MISE_A_JOUR = "15/12/2026";

export const programmes = referentiels.dispositifs as Programme[];
export const sources = referentiels.sources as Source[];
// Nom court d'une source pour l'affichage (jamais l'identifiant interne)
export const nomSource = (id: string) => sources.find((s) => s.id === id)?.court ?? "autre source";
export const financeurs = referentiels.financeurs as Financeur[];
export const couverture = referentiels.couverture as Couverture;

export const nbDispositifs = programmes.reduce((n, p) => n + p.dispositifs.length, 0);

export const fmt = (n: number) => new Intl.NumberFormat("fr-FR").format(n);
