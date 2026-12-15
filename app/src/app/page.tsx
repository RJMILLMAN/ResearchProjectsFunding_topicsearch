// Vue d'ensemble (docs/tableau-de-bord.md, section 4) : première étape du parcours, filtrée par la barre commune.
import type { Metadata } from "next";
import Link from "next/link";
import BarreFiltres from "@/components/BarreFiltres";
import Barres from "@/components/Barres";
import PoserQuestion from "@/components/PoserQuestion";
import AccueilReferentiels from "@/components/AccueilReferentiels";
import { fmt } from "@/lib/data";
import { avec, estDefaut, versQuery } from "@/lib/filtres";
import { contexte, meur, pct, pluriel, raisonIndisponible, type SearchParams } from "@/lib/page";
import { vueEnsemble, type VueEnsemble } from "@/lib/requetes";

// Toujours rendue à la demande : les filtres sont dans l'adresse, les résultats de la base en cache une heure.
export const dynamic = "force-dynamic";

export const metadata: Metadata = { title: "Tableau de bord" };

const MOTIFS: Record<string, string> = {
  organisme_national_sans_laboratoire: "organisme national sans laboratoire identifié (D-21)",
  organisme_national_centre_du_site: "centre d'un organisme national sur le site, sans laboratoire (D-21, D-26)",
};

export default async function Accueil({ searchParams }: { searchParams: SearchParams }) {
  const ctx = await contexte(searchParams);
  if (!ctx.ok) return <AccueilReferentiels raison={ctx.raison} />;
  const { filtres: f, options, ignores } = ctx;
  let v: VueEnsemble;
  try {
    v = await vueEnsemble(f);
  } catch (e) {
    return <AccueilReferentiels raison={raisonIndisponible(e)} />;
  }
  const c = v.chiffres;
  const libellePerimetre =
    f.perimetre === "GE" ? "grand établissement" : (options.noeuds.find((n) => n.node_code === f.perimetre)?.label ?? f.perimetre);
  const liste = `/projets${versQuery(f)}`;

  return (
    <>
      <h1>Projets de recherche financés</h1>
      <p className="lead">
        Université Paris-Saclay, périmètre {libellePerimetre}, depuis {f.debut ?? 2010}
        {f.fin ? ` jusqu'à ${f.fin}` : ""}. Données ouvertes de l&apos;ANR, de la Commission européenne et de scanR, mises à jour le{" "}
        {v.miseAJour ?? "?"}.
      </p>

      <BarreFiltres action="/" filtres={f} options={options} ignores={ignores} />

      <div className="cards">
        <div className="card">
          <div className="value">{fmt(c.n_projets)}</div>
          <div className="label">
            <Link href={liste}>projets distincts</Link> du périmètre
          </div>
        </div>
        <div className="card">
          <div className="value">{fmt(c.n_participations)}</div>
          <div className="label">participations du périmètre (un projet peut en compter plusieurs)</div>
        </div>
        <div className="card">
          <div className="value">{meur(c.aide_recue)}</div>
          <div className="label">
            aide reçue par le périmètre, connue pour {pct(c.n_part_aide, c.n_participations)} des participations
          </div>
        </div>
        <div className="card">
          <div className="value">{fmt(c.n_financeurs)}</div>
          <div className="label">
            {c.n_financeurs > 1 ? "financeurs" : "financeur"}, {pluriel(c.n_dispositifs, "dispositif")}
          </div>
        </div>
      </div>

      {v.centres !== null && v.centres > 0 && (
        <p className="notice">
          <strong>Périmètre à 14 : {pluriel(v.centres, "projet")} de plus</strong> si l&apos;on compte aussi les centres
          des organismes nationaux implantés sur le site (CEA Saclay, Inria Saclay…) quand aucun laboratoire n&apos;est
          identifié. Comptés à part, ils ne sont pas inclus dans les chiffres ci-dessus (D-21, D-27).
        </p>
      )}

      <div className="grille">
        <Barres
          titre="Projets par année d'appel"
          lignes={v.annees}
          lien={(l) => `/${avec(f, { debut: Number(l.cle), fin: Number(l.cle) })}`}
          note="Année d'appel ou d'édition. L'ANR ne publie pas de date de fin de projet."
        />
        <figure className="bloc">
          <figcaption>Projets par financeur</figcaption>
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th scope="col">Financeur</th>
                  <th scope="col" className="num">Projets</th>
                  <th scope="col" className="num">Participations</th>
                  <th scope="col" className="num">Aide reçue</th>
                </tr>
              </thead>
              <tbody>
                {v.financeurs.map((l) => (
                  <tr key={l.cle}>
                    <td>
                      <Link href={`/${avec(f, { financeur: [l.cle] })}`}>{l.libelle}</Link>
                    </td>
                    <td className="num">{fmt(l.n_projets)}</td>
                    <td className="num">{fmt(l.n_participations ?? 0)}</td>
                    <td className="num">
                      {meur(l.aide)}
                      <span className="muted small"> ({pct(l.n_aide ?? 0, l.n_participations ?? 0)})</span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p className="muted small">Entre parenthèses : part des participations dont l&apos;aide reçue est publiée.</p>
        </figure>
      </div>

      <div className="grille">
        <Barres
          titre="Dispositifs les plus fréquents"
          lignes={v.dispositifs}
          groupe="Programme"
          lien={(l) => (l.cle ? `/${avec(f, { dispositif: [l.cle] })}` : null)}
          note="Le DIM Île-de-France, l'INCa et l'ANSES ne publient pas de dispositif."
        />
        <Barres
          titre="Thématiques des financeurs"
          lignes={v.thematiques}
          groupe="Financeur"
          note="Nomenclatures telles que publiées (D-11) : comités ANR, panels ERC, parties Horizon. Au 15/12/2026, 62 % des projets ANR du périmètre ont un comité ; les projets sans classement sont comptés « Non classé », jamais répartis."
        />
      </div>

      <div className="grille">
        <Barres
          titre="Projets par nœud de périmètre"
          lignes={v.noeuds}
          groupe="Échelle"
          lien={(l) => `/${avec(f, { perimetre: l.cle })}`}
          note="Un projet compte dans chaque nœud où il a une participation : les lignes ne s'additionnent pas."
        />
        <Barres
          titre="Laboratoires les plus présents"
          lignes={v.laboratoires}
          lien={(l) => `/${avec(f, { perimetre: l.cle })}`}
        />
      </div>

      <section className="bloc methode" aria-labelledby="methode-titre">
        <h2 id="methode-titre">Choix de méthode et proportions</h2>
        <ul>
          <li>
            <strong>{pluriel(v.methode.alias_seul, "projet")}</strong> ({pct(v.methode.alias_seul, c.n_projets)}) ne tenant au
            périmètre que par un nom reconnu dans la table d&apos;alias, sans identifiant : rattachement automatique, à
            valider (D-26).
          </li>
          <li>
            <strong>{pluriel(v.methode.ua_seule, "projet")}</strong> ({pct(v.methode.ua_seule, c.n_projets)}) ne tenant au
            périmètre que par l&apos;UVSQ ou l&apos;Université d&apos;Évry, sans laboratoire identifié (D-25).
          </li>
          {v.methode.revue.map((r) => (
            <li key={r.motif}>
              <strong>{pluriel(r.n_participations, "participation")}</strong> ({pluriel(r.n_projets, "projet")}) en revue,{" "}
              {MOTIFS[r.motif] ?? r.motif} : non comptées, sur l&apos;ensemble de la base.
            </li>
          ))}
        </ul>
        <p className="small">
          Détail des règles sur la page <Link href="/methode">Méthode</Link>. Un projet n&apos;est jamais rattaché « au plus
          probable ».
        </p>
      </section>

      <PoserQuestion filtres={f} options={options} />

      <p className="muted small">
        {estDefaut(f) ? "Aucun filtre." : <>Filtres actifs : lien partageable dans la barre d&apos;adresse.</>} Données dérivées
        sous licence ODbL ; sources sur la page <Link href="/sources">Sources</Link>.
      </p>
    </>
  );
}
