// Tableau de bord (docs/tableau-de-bord.md) : présentation, recherche et filtres, chiffres clés, graphiques au choix
// (modèle des diapositives institutionnelles), méthode, liste des projets ; assistant à venir en colonne de droite.
import type { Metadata } from "next";
import Link from "next/link";
import AccueilReferentiels from "@/components/AccueilReferentiels";
import AssistantAVenir from "@/components/AssistantAVenir";
import Filtres from "@/components/Filtres";
import Graphique, { type Point } from "@/components/Graphique";
import Info from "@/components/Info";
import ListeProjets from "@/components/ListeProjets";
import Presentation from "@/components/Presentation";
import { couleurFinanceur } from "@/lib/couleurs";
import { fmt } from "@/lib/data";
import { avec, versQuery } from "@/lib/filtres";
import { contexte, meur, pct, pluriel, raisonIndisponible, type SearchParams } from "@/lib/page";
import { liste, vueEnsemble, type VueEnsemble } from "@/lib/requetes";
import { NOTE_AIDE, noteSource, series } from "@/lib/vue";

// Toujours rendue à la demande : les filtres sont dans l'adresse, les résultats de la base en cache une heure.
export const dynamic = "force-dynamic";

export const metadata: Metadata = { title: "Tableau de bord" };

export default async function Accueil({ searchParams }: { searchParams: SearchParams }) {
  const ctx = await contexte(searchParams);
  if (!ctx.ok) return <AccueilReferentiels raison={ctx.raison} />;
  const { filtres: f, options, ignores } = ctx;
  let v: VueEnsemble;
  let projets: Awaited<ReturnType<typeof liste>>;
  try {
    [v, projets] = await Promise.all([vueEnsemble(f), liste({ ...f, page: 1 })]);
  } catch (e) {
    return <AccueilReferentiels raison={raisonIndisponible(e)} />;
  }
  const c = v.chiffres;
  const source = noteSource(f, options, v.miseAJour);
  const noms = new Map(options.financeurs.map((x) => [x.funder_id, x.name]));
  const pAnnees: Point[] = v.annees.map((l) => ({
    cle: l.cle,
    libelle: l.libelle,
    valeur: l.n_projets,
    href: `/${avec(f, { debut: Number(l.cle), fin: Number(l.cle) })}`,
  }));
  const pic = [...v.annees].sort((a, b) => b.n_projets - a.n_projets)[0];
  const pFinanceurs: Point[] = v.financeurs.map((l) => ({
    cle: l.cle,
    libelle: l.libelle,
    valeur: l.n_projets,
    couleur: couleurFinanceur(l.cle),
    href: `/${avec(f, { financeur: [l.cle] })}`,
  }));
  const premier = v.financeurs[0];
  const pDispositifs: Point[] = v.dispositifs.map((l) => ({
    cle: l.cle || "aucun",
    libelle: l.code && !l.libelle.includes(l.code) ? `${l.libelle} (${l.code})` : l.libelle,
    valeur: l.n_projets,
    href: l.cle ? `/${avec(f, { dispositif: [l.cle] })}` : null,
  }));
  const pThemes: Point[] = v.thematiques.map((l) => ({
    cle: `${l.groupe}|${l.cle}`,
    libelle: /^non class/i.test(l.libelle) && l.groupe ? `Non classé (${l.groupe})` : l.libelle.replace(/\*$/, ""),
    valeur: l.n_projets,
  }));
  const pNoeuds: Point[] = v.noeuds.map((l) => ({
    cle: l.cle,
    libelle: l.libelle,
    valeur: l.n_projets,
    href: `/${avec(f, { perimetre: [l.cle] })}`,
  }));
  const pLabos: Point[] = v.laboratoires.map((l) => ({
    cle: l.cle,
    libelle: l.libelle,
    valeur: l.n_projets,
    href: `/${avec(f, { perimetre: [l.cle] })}`,
  }));

  return (
    <div className="page-outils">
      <div className="principal">
        <Presentation miseAJour={v.miseAJour} />
        <Filtres action="/" filtres={f} options={options} ignores={ignores} />

        <section aria-labelledby="chiffres">
          <h2 id="chiffres" className="sr-only">
            Chiffres clés
          </h2>
          <div className="cards">
            <div className="card">
              <div className="value">{fmt(c.n_projets)}</div>
              <div className="label">
                <Link href={`/projets${versQuery(f)}`}>{c.n_projets > 1 ? "projets financés" : "projet financé"}</Link>, compté{c.n_projets > 1 ? "s" : ""} une fois{" "}
                <Info libelle="Unité de compte">
                  Un projet est compté une fois, même s&apos;il réunit plusieurs laboratoires du périmètre (D-03).
                </Info>
              </div>
            </div>
            <div className="card">
              <div className="value">{fmt(c.n_participations)}</div>
              <div className="label">participations de laboratoires ou d&apos;établissements du périmètre</div>
            </div>
            <div className="card">
              <div className="value">{meur(c.aide_recue)}</div>
              <div className="label">
                d&apos;aide reçue par le périmètre{" "}
                <Info libelle="Montant">
                  Somme des aides versées aux participations du périmètre, connue pour {pct(c.n_part_aide, c.n_participations)}{" "}
                  d&apos;entre elles (D-04). L&apos;aide totale d&apos;un projet, tous partenaires confondus, figure sur sa fiche.{" "}
                  {NOTE_AIDE}
                  {c.aide_a_defaut ? ` Dans cette sélection, ${meur(c.aide_a_defaut)} viennent de scanR.` : ""}
                </Info>
              </div>
            </div>
            <div className="card">
              <div className="value">{fmt(c.n_dispositifs)}</div>
              <div className="label">
                {c.n_dispositifs > 1 ? "dispositifs" : "dispositif"}, {pluriel(c.n_financeurs, "financeur")}
              </div>
            </div>
          </div>
          {v.centres !== null && v.centres > 0 && (
            <p className="notice small">
              <strong>Périmètre à 14 : {pluriel(v.centres, "projet")} de plus</strong> si l&apos;on compte aussi les centres
              des organismes nationaux du site (CEA Saclay, Inria Saclay…) sans laboratoire identifié, montrés à part
              (D-27).
            </p>
          )}
        </section>

        <section className="grille" aria-label="Graphiques">
          <Graphique
            titre={pic ? `Pic en ${pic.libelle} : ${pluriel(pic.n_projets, "projet")}` : "Projets par année"}
            sousTitre="Projets par année d'appel ; l'évolution montre chaque financeur"
            source={source}
            types={["courbe", "barres"]}
            points={pAnnees}
            courbes={series(v, noms)}
            temporel
          />
          <Graphique
            titre={premier ? `${premier.libelle.replace(/\s*\(.*\)$/, "")} : ${pct(premier.n_projets, c.n_projets)} des projets` : "Financeurs"}
            sousTitre="Répartition des projets par financeur"
            source={source}
            types={["anneau", "barres"]}
            points={pFinanceurs}
          />
          <Graphique
            titre={v.dispositifs[0] ? `Premier dispositif : ${v.dispositifs[0].libelle}` : "Dispositifs"}
            sousTitre="Les quinze dispositifs qui financent le plus de projets"
            source={`${source} · DIM Île-de-France, INCa et ANSES : dispositif non publié`}
            types={["barres"]}
            points={pDispositifs}
            max={15}
          />
          <Graphique
            titre="Thématiques des financeurs"
            sousTitre="Comités ANR, panels ERC et parties Horizon, tels que publiés (D-11) ; « Non classé » compté à part"
            source={source}
            types={["barres"]}
            points={pThemes}
            max={15}
          />
          <Graphique
            titre="Où se situent les projets"
            sousTitre="Projets par nœud de périmètre (un projet compte dans chaque nœud où il a une participation)"
            source={source}
            types={["barres"]}
            points={pNoeuds}
            max={20}
          />
          <Graphique
            titre={v.laboratoires[0] ? `${v.laboratoires[0].libelle} en tête des laboratoires` : "Laboratoires"}
            sousTitre="Les dix laboratoires présents dans le plus de projets"
            source={source}
            types={["barres"]}
            points={pLabos}
          />
        </section>

        <section className="methode-courte" aria-labelledby="methode-titre">
          <h2 id="methode-titre">
            Choix de méthode{" "}
            <Info libelle="Détail des proportions">
              {v.methode.revue.map((r) => (
                <span key={r.motif} className="bloc-ligne">
                  {pluriel(r.n_participations, "participation")} en revue ({r.motif.replaceAll("_", " ")}) : non comptées,
                  sur l&apos;ensemble de la base.
                </span>
              ))}
            </Info>
          </h2>
          <p className="small">
            Parmi les {fmt(c.n_projets)} projets : {pluriel(v.methode.alias_seul, "projet")} ({pct(v.methode.alias_seul, c.n_projets)}) ne
            tiennent au périmètre que par un nom d&apos;établissement reconnu, à valider (D-26) ;{" "}
            {pluriel(v.methode.ua_seule, "projet")} que par l&apos;UVSQ ou l&apos;Université d&apos;Évry sans laboratoire (D-25).{" "}
            <Link href="/methode">Méthode complète</Link>
          </p>
        </section>

        <section aria-labelledby="liste-titre">
          <h2 id="liste-titre">
            Projets ({fmt(projets.total)}){" "}
            <span className="small">
              <Link href={`/projets${versQuery(f)}`}>voir toute la liste</Link> ·{" "}
              <a href={`/projets/export${versQuery(f)}`} download>
                exporter (CSV)
              </a>
            </span>
          </h2>
          <ListeProjets lignes={projets.lignes.slice(0, 20)} />
        </section>
      </div>
      <AssistantAVenir page="Tableau de bord" />
    </div>
  );
}
