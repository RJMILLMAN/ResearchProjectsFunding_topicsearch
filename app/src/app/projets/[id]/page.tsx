// Fiche projet : organisations (jamais de personnes), rôle, aide si publiée, sources et provenance.
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { eur, raisonIndisponible } from "@/lib/page";
import { fiche, type Fiche } from "@/lib/requetes";

type Params = Promise<{ id: string }>;

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  return { title: decodeURIComponent((await params).id) };
}

export default async function FicheProjet({ params }: { params: Params }) {
  const id = decodeURIComponent((await params).id);
  if (!/^[A-Z0-9_-]{2,16}:[^\s]{1,80}$/.test(id)) notFound();
  let fp: Fiche | null;
  try {
    fp = await fiche(id);
  } catch (e) {
    return <p className="notice">{raisonIndisponible(e)}</p>;
  }
  if (!fp) notFound();
  const p = fp.projet;
  return (
    <>
      <p className="small">
        <Link href="/projets">← Liste des projets</Link>
      </p>
      <h1>{p.acronym || p.project_id}</h1>
      {p.title && <p className="lead">{p.title}</p>}
      {p.title_en && p.title_en !== p.title && <p className="muted">{p.title_en}</p>}

      <dl className="facts">
        <dt>Financeur</dt>
        <dd>{p.financeur ?? p.funder_id}</dd>
        <dt>Dispositif</dt>
        <dd>
          {p.dispositif ? `${p.dispositif}${p.programme ? ` (${p.programme})` : ""}` : "non publié par la source"}
          {p.dispositif_code && p.dispositif && !p.dispositif.includes(p.dispositif_code) && (
            <span className="muted small"> · code {p.dispositif_code}</span>
          )}
          {p.instrument_detail ? ` · ${p.instrument_detail}` : ""}
        </dd>
        <dt>Identifiant</dt>
        <dd>
          {p.project_id}
          {p.grant_doi && (
            <>
              {" · "}
              <a href={`https://doi.org/${p.grant_doi}`}>DOI {p.grant_doi}</a>
            </>
          )}
        </dd>
        <dt>Année d&apos;appel</dt>
        <dd>{p.call_year ?? "non publiée"}</dd>
        <dt>Dates</dt>
        <dd>
          {p.start_date ? `début ${p.start_date}` : "début non publié"}, {p.end_date ? `fin ${p.end_date}` : "fin non publiée par la source"}
        </dd>
        <dt>Aide totale du projet</dt>
        <dd>
          {eur(p.aide_totale)}
          <span className="muted small"> (tous partenaires confondus ; coût total {eur(p.cout_total)})</span>
        </dd>
        {p.funder_classification && p.funder_classification.length > 0 && (
          <>
            <dt>Classement du financeur</dt>
            <dd>{p.funder_classification.map((c) => c.replace(/\*$/, "")).join(" ; ")}</dd>
          </>
        )}
      </dl>

      {fp.centre && (
        <p className="notice small">
          Un centre d&apos;organisme national implanté sur le site participe à ce projet sans laboratoire identifié : il est
          compté à part du périmètre (D-21, D-27).
        </p>
      )}

      <h2>Participations</h2>
      <div className="table-wrap">
        <table>
          <thead>
            <tr>
              <th scope="col">Organisation</th>
              <th scope="col">Rôle</th>
              <th scope="col" className="num">Aide reçue</th>
              <th scope="col">Périmètre</th>
              <th scope="col">Sources</th>
            </tr>
          </thead>
          <tbody>
            {fp.participations.map((a, i) => (
              <tr key={i}>
                <td>{a.organisation}</td>
                <td>{a.role ?? ""}</td>
                <td className="num">{eur(a.funded_amount)}</td>
                <td>{a.perimetre ? "oui" : ""}</td>
                <td className="small">{(a.source_ids ?? []).join(", ")}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {p.abstract && (
        <>
          <h2>Résumé</h2>
          <p className="prose">{p.abstract}</p>
        </>
      )}

      <h2>Provenance</h2>
      <ul className="small">
        {fp.sources.map((s) => (
          <li key={`${s.source_id}|${s.source_record_id}`}>
            <Link href={`/sources#${s.source_id}`}>{s.source_id}</Link>, enregistrement {s.source_record_id}, lu le {s.fetched_at}
          </li>
        ))}
      </ul>
    </>
  );
}
