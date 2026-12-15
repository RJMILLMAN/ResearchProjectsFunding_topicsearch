// Répartition en barres horizontales, sous forme de tableau accessible ; chaque ligne applique un filtre.
import Link from "next/link";
import { fmt } from "@/lib/data";
import type { Ligne } from "@/lib/requetes";

export default function Barres({
  titre,
  lignes,
  lien,
  groupe,
  note,
}: {
  titre: string;
  lignes: Ligne[];
  lien?: (l: Ligne) => string | null;
  groupe?: string;
  note?: React.ReactNode;
}) {
  const max = Math.max(1, ...lignes.map((l) => l.n_projets));
  return (
    <figure className="bloc">
      <figcaption>{titre}</figcaption>
      {lignes.length === 0 ? (
        <p className="muted small">Aucun projet pour ces filtres.</p>
      ) : (
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th scope="col">Libellé</th>
                {groupe && <th scope="col">{groupe}</th>}
                <th scope="col" className="num">
                  Projets
                </th>
                <th scope="col">
                  <span className="sr-only">Part</span>
                </th>
              </tr>
            </thead>
            <tbody>
              {lignes.map((l) => {
                const href = lien?.(l) ?? null;
                return (
                  <tr key={`${l.groupe ?? ""}|${l.cle}`}>
                    <td>
                      {href ? <Link href={href}>{l.libelle}</Link> : l.libelle}
                      {l.code && !l.libelle.includes(l.code) && <span className="muted small"> · {l.code}</span>}
                    </td>
                    {groupe && <td className="muted">{l.groupe}</td>}
                    <td className="num">{fmt(l.n_projets)}</td>
                    <td className="bar" aria-hidden="true">
                      <span className="fill" style={{ width: `${(100 * l.n_projets) / max}%` }} />
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
      {note && <p className="muted small">{note}</p>}
    </figure>
  );
}
