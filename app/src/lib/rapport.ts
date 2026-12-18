// Rapport de la sélection, commun aux exports PowerPoint et Excel : données, description de la sélection, méthode.
// Les chiffres sont ceux du tableau de bord pour les mêmes filtres (mêmes requêtes, même cache).
import { libelleAvancee } from "./avancee";
import { libelleRequete, requete } from "./thematiques";
import { clics } from "./clics";
import { nomCourt } from "./couleurs";
import { sources } from "./data";
import { ANNEE_MIN, ROLES, type Filtres } from "./filtres";
import {
  blocsSelection,
  dispositifsSelection,
  listeExport,
  vueEnsemble,
  type LigneBloc,
  type LigneDispositif,
  type LigneProjet,
  type OptionsAffichage,
  type VueEnsemble,
} from "./requetes";
import { graphiques, libellePerimetre, NOTE_AIDE, type Graphiques } from "./vue";

export type Rapport = {
  filtres: Filtres;
  v: VueEnsemble;
  g: Graphiques;
  dispositifs: LigneDispositif[];
  projets: LigneProjet[];
  // Blocs du thème versionné choisi (vide sans thème) : code, libellé, projets
  blocs: (LigneBloc & { libelle: string })[];
  selection: { libelle: string; valeur: string }[];
  titreSelection: string;
  // Vrai après une recherche par mots-clés (ou un thème) : la couverture parle alors de périmètre
  parRecherche: boolean;
  dateEdition: string;
  dateCourte: string; // JJ/MM/AAAA, couverture du PowerPoint
  source: string;
};

export function decrireSelection(f: Filtres, o: OptionsAffichage): { libelle: string; valeur: string }[] {
  const nomsDispositifs = new Map(o.dispositifs.map((d) => [d.id, d.label]));
  const out = [
    { libelle: "Périmètre", valeur: libellePerimetre(f, o) },
    { libelle: "Années d'appel", valeur: `${f.debut ?? ANNEE_MIN} à ${f.fin ?? "aujourd'hui"}` },
    { libelle: "Financeur", valeur: f.financeur.length ? f.financeur.map(nomCourt).join(", ") : "tous" },
    {
      libelle: "Dispositif",
      valeur: f.dispositif.length
        ? f.dispositif.length > 4
          ? `${f.dispositif.length} dispositifs`
          : f.dispositif.map((d) => nomsDispositifs.get(d) ?? d).join(", ")
        : "tous",
    },
    { libelle: "Type de projet", valeur: f.type.length ? f.type.join(", ") : "tous" },
    { libelle: "Rôle du périmètre", valeur: f.role.length ? f.role.map((r) => ROLES[r] ?? r).join(", ") : "tous" },
  ];
  if (f.q) out.push({ libelle: "Recherche", valeur: `« ${f.q} » (titres, résumés, mots-clés)` });
  const rq = libelleRequete(f.requete, f.confiance);
  if (rq) out.push({ libelle: "Thème", valeur: rq });
  if (f.avancee.length) out.push({ libelle: "Recherche avancée", valeur: libelleAvancee(f.avancee).replace(/^recherche avancée \((.*)\)$/, "$1") });
  for (const c of clics(f)) out.push({ libelle: c.libelle, valeur: c.valeur });
  return out;
}

export const METHODE: { titre: string; texte: string }[] = [
  {
    titre: "Sources",
    texte:
      "Données ouvertes : projets de l'ANR depuis 2010 (data.gouv.fr, data.anr.fr), projets européens depuis 2014 (PCRI du ministère, CORDIS), participations complétées par scanR. Données dérivées sous licence ODbL, avec mention des producteurs.",
  },
  {
    titre: "Unité de compte",
    texte:
      "Un projet est compté une fois, même s'il réunit plusieurs laboratoires du périmètre. Une participation publiée par plusieurs sources n'est comptée qu'une fois.",
  },
  {
    titre: "Rattachement au périmètre",
    texte:
      "Par identifiant exact (RNSR, SIREN, PIC, ROR, Paysage), par la succession d'un laboratoire fermé publiée par le RNSR ou par un nom reconnu d'établissement du site, à valider. Jamais « au plus probable ». Un organisme national sans laboratoire identifié n'est pas compté ; les centres des organismes du site sont montrés à part.",
  },
  { titre: "Aide reçue", texte: NOTE_AIDE },
  {
    titre: "Thématiques et dispositifs",
    texte:
      "Thématiques telles que publiées par les financeurs (comités de l'ANR, actions européennes). Dispositifs avec leurs libellés lisibles ; l'Appel à projets générique réunit les appels 2014 à 2026.",
  },
  {
    titre: "Limites",
    texte:
      "L'ANR ne publie pas la date de fin de ses projets ; la Région Île-de-France, l'INCa et l'Anses ne publient pas de dispositif ; l'année en cours est provisoire.",
  },
];

export async function construireRapport(f: Filtres, o: OptionsAffichage): Promise<Rapport> {
  const [v, dispositifs, projets, blocs] = await Promise.all([vueEnsemble(f), dispositifsSelection(f), listeExport(f), blocsSelection(f)]);
  const maintenant = new Date();
  const date = new Intl.DateTimeFormat("fr-FR", { day: "numeric", month: "long", year: "numeric", timeZone: "Europe/Paris" }).format(maintenant);
  const dateCourte = new Intl.DateTimeFormat("fr-FR", { day: "2-digit", month: "2-digit", year: "numeric", timeZone: "Europe/Paris" }).format(maintenant);
  const libellesBlocs = new Map((f.requete ? requete(f.requete)?.blocs ?? [] : []).map((b) => [b.code, b.libelle]));
  return {
    filtres: f,
    v,
    g: graphiques(v, f, "/"),
    dispositifs,
    projets,
    blocs: blocs.map((b) => ({ ...b, libelle: libellesBlocs.get(b.code) ?? b.code })),
    selection: decrireSelection(f, o),
    parRecherche: Boolean(f.q || f.requete || f.avancee.length),
    titreSelection: `${titrePerimetre(libellePerimetre(f, o))}, ${f.debut ?? ANNEE_MIN}-${f.fin ?? "aujourd'hui"}${f.q ? `, sur la thématique « ${f.q} »` : ""}${f.requete ? `, ${requete(f.requete)?.libelle.toLowerCase()}` : ""}${f.avancee.length && !f.q && !f.requete ? ", par recherche avancée" : ""}`,
    dateEdition: date,
    dateCourte,
    source: `Source : ANR, Commission européenne, scanR ; mise à jour des données : ${v.miseAJour ?? "?"} ; édité le ${date}`,
  };
}

export const SOURCES_RAPPORT = sources;

// Titres des exports : majuscule initiale seulement (« Grand établissement », demande du porteur du 18/12/2026)
export function titrePerimetre(libelle: string) {
  return libelle.charAt(0).toUpperCase() + libelle.slice(1);
}
