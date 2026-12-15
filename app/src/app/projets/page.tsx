// Liste des projets (docs/tableau-de-bord.md, section 3) : mêmes filtres que la vue d'ensemble, export CSV.
import type { Metadata } from "next";
import Link from "next/link";
import BarreFiltres from "@/components/BarreFiltres";
import { versQuery } from "@/lib/filtres";
import { contexte, eur, pluriel, raisonIndisponible, type SearchParams } from "@/lib/page";
import { liste, PAR_PAGE } from "@/lib/requetes";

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
  try {
    r = await liste(f);
  } catch (e) {
    return (
      <>
        <h1>Projets</h1>
        <p className="notice">{raisonIndisponible(e)}</p>
      </>
    );
  }
  const pages = Math.max(1, Math.ceil(r.total / PAR_PAGE));
  const page = Math.min(f.page, pages);
  const lienPage = (n: number) => `/projets${versQuery({ ...f, page: n }, false)}`;
  return (
    <>
      <h1>Projets</h1>
      <BarreFiltres action="/projets" filtres={f} options={options} ignores={ignores} />
      <p className="resultat">
        <strong>{pluriel(r.total, "projet")}</strong> {r.total > 1 ? "correspondent" : "correspond"} à ces filtres.{" "}
        <a href={`/projets/export${versQuery(f)}`} download>
          Exporter la liste (CSV)
        </a>
        {" · "}
        <Link href={`/${versQuery(f)}`}>Vue d&apos;ensemble</Link>
      </p>
      {r.total > 0 && (
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th scope="col">Projet</th>
                <th scope="col">Financeur et dispositif</th>
                <th scope="col" className="num">Année</th>
                <th scope="col">Rôle du périmètre</th>
                <th scope="col" className="num">Aide reçue par le périmètre</th>
              </tr>
            </thead>
            <tbody>
              {r.lignes.map((p) => (
                <tr key={p.project_id}>
                  <td>
                    <Link href={`/projets/${encodeURIComponent(p.project_id)}`}>{p.acronym || p.project_id}</Link>
                    {p.title && <div className="small muted">{p.title}</div>}
                  </td>
                  <td>
                    {p.funder_id}
                    {p.dispositif ? ` · ${p.dispositif}` : ""}
                    {p.dispositif_code && p.dispositif && !p.dispositif.includes(p.dispositif_code) && (
                      <span className="muted small"> ({p.dispositif_code})</span>
                    )}
                    {p.instrument_detail ? ` · ${p.instrument_detail}` : ""}
                  </td>
                  <td className="num">{p.call_year ?? ""}</td>
                  <td>{p.roles}</td>
                  <td className="num">{eur(p.aide_recue)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      {pages > 1 && (
        <nav className="pagination" aria-label="Pages">
          {page > 1 && <Link href={lienPage(page - 1)}>← Précédente</Link>}
          <span>
            Page {page} sur {pages}
          </span>
          {page < pages && <Link href={lienPage(page + 1)}>Suivante →</Link>}
        </nav>
      )}
    </>
  );
}
