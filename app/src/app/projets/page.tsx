// Page Projets : mêmes filtres que le tableau de bord, chiffres et graphiques clés de la sélection, liste complète
// paginée (triée par pertinence quand une recherche est posée), export CSV ; assistant à venir en colonne de droite.
import type { Metadata } from "next";
import Link from "next/link";
import AssistantAVenir from "@/components/AssistantAVenir";
import Filtres from "@/components/Filtres";
import Graphique, { type Point } from "@/components/Graphique";
import Info from "@/components/Info";
import ListeProjets from "@/components/ListeProjets";
import { couleurFinanceur } from "@/lib/couleurs";
import { fmt } from "@/lib/data";
import { avec, versQuery } from "@/lib/filtres";
import { contexte, meur, pct, pluriel, raisonIndisponible, type SearchParams } from "@/lib/page";
import { liste, PAR_PAGE, vueEnsemble } from "@/lib/requetes";
import { NOTE_AIDE, noteSource, series } from "@/lib/vue";

// Toujours rendue à la demande : les filtres sont dans l'adresse, les résultats de la base en cache une heure.
export const dynamic = "force-dynamic";

export const metadata: Metadata = { title: "Projets" };

export default async function Projets({ searchParams }: { searchParams: SearchParams }) {
  const ctx = await contexte(searchParams);
  if (!ctx.ok)
    return (
      <>
        <h1>Projets</h1>
        <p className="notice">{ctx.raison}</p>
      </>
    );
  const { filtres: f, options, ignores } = ctx;
  let r: Awaited<ReturnType<typeof liste>>;
  let v: Awaited<ReturnType<typeof vueEnsemble>>;
  try {
    [r, v] = await Promise.all([liste(f), vueEnsemble(f)]);
  } catch (e) {
    return (
      <>
        <h1>Projets</h1>
        <p className="notice">{raisonIndisponible(e)}</p>
      </>
    );
  }
  const c = v.chiffres;
  const source = noteSource(f, options, v.miseAJour);
  const noms = new Map(options.financeurs.map((x) => [x.funder_id, x.name]));
  const pages = Math.max(1, Math.ceil(r.total / PAR_PAGE));
  const page = Math.min(f.page, pages);
  const lienPage = (n: number) => `/projets${versQuery({ ...f, page: n }, false)}`;
  const pAnnees: Point[] = v.annees.map((l) => ({ cle: l.cle, libelle: l.libelle, valeur: l.n_projets }));
  const pFinanceurs: Point[] = v.financeurs.map((l) => ({
    cle: l.cle,
    libelle: l.libelle,
    valeur: l.n_projets,
    couleur: couleurFinanceur(l.cle),
    href: `/projets${avec(f, { financeur: [l.cle] })}`,
  }));

  return (
    <div className="page-outils">
      <div className="principal">
        <h1>Projets</h1>
        <p className="lead">
          {f.q ? (
            <>
              Recherche «&nbsp;{f.q}&nbsp;» : {pluriel(r.total, "projet")}, du plus pertinent au moins pertinent.
            </>
          ) : (
            <>Tous les projets de la sélection, du plus récent au plus ancien.</>
          )}
        </p>
        <Filtres action="/projets" filtres={f} options={options} ignores={ignores} />

        <div className="cards">
          <div className="card">
            <div className="value">{fmt(c.n_projets)}</div>
            <div className="label">{c.n_projets > 1 ? "projets" : "projet"}</div>
          </div>
          <div className="card">
            <div className="value">{fmt(c.n_participations)}</div>
            <div className="label">participations du périmètre</div>
          </div>
          <div className="card">
            <div className="value">{meur(c.aide_recue)}</div>
            <div className="label">
              d&apos;aide reçue, connue pour {pct(c.n_part_aide, c.n_participations)} des participations{" "}
              <Info libelle="Source du montant">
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

        {r.total > 0 && (
          <div className="grille">
            <Graphique
              titre="Projets par année"
              sousTitre="Projets de la sélection par année d'appel"
              source={source}
              types={["barres", "courbe"]}
              points={pAnnees}
              courbes={series(v, noms)}
              temporel
            />
            <Graphique
              titre="Financeurs"
              sousTitre="Répartition des projets de la sélection"
              source={source}
              types={["anneau", "barres"]}
              points={pFinanceurs}
            />
          </div>
        )}

        <h2>
          Liste ({fmt(r.total)}){" "}
          <span className="small">
            <a href={`/projets/export${versQuery(f)}`} download>
              exporter (CSV)
            </a>{" "}
            · <Link href={`/${versQuery(f)}`}>tableau de bord</Link>
          </span>
        </h2>
        <ListeProjets lignes={r.lignes} />
        {pages > 1 && (
          <nav className="pagination" aria-label="Pages">
            {page > 1 && <Link href={lienPage(page - 1)}>← Précédente</Link>}
            <span>
              Page {page} sur {pages}
            </span>
            {page < pages && <Link href={lienPage(page + 1)}>Suivante →</Link>}
          </nav>
        )}
      </div>
      <AssistantAVenir page="Projets" />
    </div>
  );
}
