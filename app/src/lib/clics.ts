// Filtres posés par un clic sur un graphique (thématique publiée, thème et champ OpenAlex) : libellés lisibles pour
// le formulaire, les lignes de source et la description de la sélection des exports.
import { libelleThematique, type Filtres } from "./filtres";
import { champFr } from "./openalex";

export type Clic = { cle: "thematique" | "theme" | "champ"; libelle: string; valeur: string };

export function clics(f: Filtres): Clic[] {
  const out: Clic[] = [];
  if (f.thematique) out.push({ cle: "thematique", libelle: "Thématique du financeur", valeur: libelleThematique(f.thematique) });
  if (f.theme) out.push({ cle: "theme", libelle: "Thème", valeur: f.libelles?.theme ?? f.theme });
  if (f.champ) out.push({ cle: "champ", libelle: "Champ disciplinaire", valeur: champFr(f.champ) });
  return out;
}
