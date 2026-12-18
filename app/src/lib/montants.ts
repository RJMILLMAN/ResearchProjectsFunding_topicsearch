// Affichage des montants (demande du porteur du 18/12/2026) : une aide enregistrée à zéro s'affiche « 0 € » ; sous
// 0,5 M€, le montant s'affiche en euros (49 957 €) plutôt qu'arrondi à « 0 M€ » ; au-delà, en millions d'euros.
// Une aide absente garde son libellé (« non publiée »). Module sans dépendance : il sert au site et aux exports.

export const SEUIL_EUROS = 500_000;

const euros = new Intl.NumberFormat("fr-FR", { maximumFractionDigits: 0 });

export function montant(
  x: number | null | undefined,
  { absent = "non publiée", decimaleFixe = false }: { absent?: string; decimaleFixe?: boolean } = {},
): string {
  if (x === null || x === undefined || Number.isNaN(x)) return absent;
  if (Math.abs(x) < SEUIL_EUROS) return `${euros.format(Math.round(x))} €`;
  const m = new Intl.NumberFormat("fr-FR", { maximumFractionDigits: 1, minimumFractionDigits: decimaleFixe ? 1 : 0 });
  return `${m.format(x / 1e6)} M€`;
}

// Milliers d'euros (tableau des principaux projets du PowerPoint, demande du porteur du 18/12/2026)
export function milliers(x: number | null | undefined, absent = "non publiée"): string {
  if (x === null || x === undefined || Number.isNaN(x)) return absent;
  return `${euros.format(Math.round(x / 1000))} k€`;
}
