// Tableau de bord (docs/tableau-de-bord.md) : présentation, recherche et filtres, chiffres clés, graphiques au choix
// (modèle des diapositives institutionnelles), méthode, liste des projets ; assistant à venir en colonne de droite.
import type { Metadata } from "next";
import Link from "next/link";
import AccueilReferentiels from "@/components/AccueilReferentiels";
import AssistantAVenir from "@/components/AssistantAVenir";
import BoiteExport from "@/components/BoiteExport";
import Filtres from "@/components/Filtres";
import Graphique, { type Point } from "@/components/Graphique";
import Info from "@/components/Info";
import ListeProjets from "@/components/ListeProjets";
import Presentation from "@/components/Presentation";
import { nomCourt } from "@/lib/couleurs";
import { fmt } from "@/lib/data";
import { avec, versQuery } from "@/lib/filtres";
import { contexte, meur, pct, pluriel, raisonIndisponible, type SearchParams } from "@/lib/page";
import { liste, vueEnsemble, type VueEnsemble } from "@/lib/requetes";
import { graphiques, NOTE_AIDE, noteSource, series } from "@/lib/vue";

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
  const g = graphiques(v, f, "/");
  const premier = v.financeurs[0];
  const premiereFamille = [...g.familles].sort((a, b) => b.valeur - a.valeur)[0];
  const premierLabo = [...g.labos].reduce((m, p) => m.set(p.cle, { ...p, valeur: (m.get(p.cle)?.valeur ?? 0) + p.valeur }), new Map<string, Point>());
  const labo1 = [...premierLabo.values()].sort((a, b) => b.valeur - a.valeur)[0];

  return (
    <div className="page-outils">
      <div className="principal">
        <Presentation miseAJour={v.miseAJour} />
        <div className="formulaire-et-export">
          <Filtres action="/" filtres={f} options={options} ignores={ignores} />
          <BoiteExport query={versQuery(f)} />
        </div>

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
            titre="Projets par année d'appel"
            sousTitre={g.pic ? `Pic en ${g.pic.annee} : ${pluriel(g.pic.n, "projet")}` : undefined}
            source={source}
            types={["courbe", "barres"]}
            points={g.annees}
            courbes={series(v)}
            temporel
            fichier="projets-par-annee"
          />
          <Graphique
            titre="Répartition des projets par financeur"
            sousTitre={premier ? `${nomCourt(premier.cle)} : ${pct(premier.n_projets, c.n_projets)} des projets` : undefined}
            source={source}
            types={["anneau", "barres"]}
            points={g.financeurs}
            fichier="projets-par-financeur"
          />
          <Graphique
            titre="Dispositifs de financement"
            sousTitre={premiereFamille ? `En tête : ${premiereFamille.libelle} (${pluriel(premiereFamille.valeur, "projet")})` : undefined}
            source={`${source} · Dispositifs regroupés par libellé, toutes années d'appel (AAPG 2014 à 2026 réunis) · DIM Île-de-France, INCa et Anses : dispositif non publié`}
            types={["barres", "bulles"]}
            points={g.familles}
            cellules={g.cellules}
            filtreGroupe={{ libelle: "Financeur" }}
            max={10}
            fichier="dispositifs"
          />
          <Graphique
            titre="Thématiques des financeurs"
            sousTitre="Comités de l'ANR, actions et piliers européens, tels que publiés (D-11)"
            source={source}
            types={["barres"]}
            points={g.themes}
            filtreGroupe={{ libelle: "Financeur", defaut: "ANR", tous: false }}
            notes={g.notesThemes}
            max={10}
            fichier="thematiques"
          />
          <Graphique
            titre="Thèmes des projets (taxonomie OpenAlex)"
            sousTitre={
              g.sujets[0]
                ? `${g.sujets[0].libelle} en tête : ${pluriel(g.sujets[0].valeur, "projet")}`
                : "Thèmes en cours de calcul"
            }
            source={`${source} · Thèmes calculés pour ${pluriel(v.classes, "projet")} sur ${fmt(c.n_projets)} (${pct(v.classes, c.n_projets)}), au plus trois par projet, d'après le titre, les mots-clés et le résumé (D-32 : méthode crisalid-taxi, modèle multilingual-e5-small) · Libellés des thèmes en anglais, tels que publiés par OpenAlex`}
            types={["barres"]}
            points={g.sujets}
            filtreGroupe={{ libelle: "Domaine" }}
            max={15}
            fichier="themes-des-projets"
          />
          <Graphique
            titre="Champs disciplinaires des projets (taxonomie OpenAlex)"
            sousTitre={g.champs[0] ? `${g.champs[0].libelle} en tête : ${pluriel(g.champs[0].valeur, "projet")}` : undefined}
            source={`${source} · Un projet compte dans chaque champ de ses thèmes (D-32)`}
            types={["barres"]}
            points={g.champs}
            filtreGroupe={{ libelle: "Domaine" }}
            max={15}
            fichier="champs-des-projets"
          />
          <Graphique
            titre="Projets par ensemble du périmètre"
            sousTitre="Un projet compte dans chaque ensemble où il a une participation"
            source={source}
            types={["barres"]}
            points={g.noeuds}
            filtreGroupe={{ libelle: "Échelle" }}
            max={15}
            fichier="ensembles-du-perimetre"
          />
          <Graphique
            titre="Laboratoires présents dans le plus de projets"
            sousTitre={labo1 ? `${labo1.libelle} en tête (${pluriel(labo1.valeur, "projet")})` : undefined}
            source={source}
            types={["barres"]}
            points={g.labos}
            filtreGroupe={{ libelle: "Financeur" }}
            max={10}
            fichier="laboratoires"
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
