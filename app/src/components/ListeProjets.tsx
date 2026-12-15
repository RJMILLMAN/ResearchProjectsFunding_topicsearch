// Liste des projets (bas de page du tableau de bord, page Projets) : acronyme, titre, financeur et dispositif, année,
// rôle et aide reçue par le périmètre.
import Link from "next/link";
import { eur } from "@/lib/page";
import type { LigneProjet } from "@/lib/requetes";

export default function ListeProjets({ lignes }: { lignes: LigneProjet[] }) {
  if (lignes.length === 0) return <p className="muted">Aucun projet pour ces filtres.</p>;
  return (
    <div className="table-wrap">
      <table>
        <thead>
          <tr>
            <th scope="col">Projet</th>
            <th scope="col">Financeur et dispositif</th>
            <th scope="col" className="num">
              Année
            </th>
            <th scope="col">Rôle du périmètre</th>
            <th scope="col" className="num">
              Aide reçue par le périmètre
            </th>
          </tr>
        </thead>
        <tbody>
          {lignes.map((p) => (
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
  );
}
