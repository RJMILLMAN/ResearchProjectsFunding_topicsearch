"use client";

import { useMemo, useState } from "react";
import type { Programme } from "@/lib/data";

const fmt = (n: number) => new Intl.NumberFormat("fr-FR").format(n);
const COURT: Record<string, string> = {
  "ANR:DGDS": "ANR, appels à projets",
  "ANR:PIA": "ANR, PIA et France 2030",
  "EC:H2020": "Horizon 2020",
  "EC:HE": "Horizon Europe",
};
const norm = (s: string) => s.normalize("NFD").replace(/\p{Diacritic}/gu, "").toLowerCase();

export default function Explorer({ programmes }: { programmes: Programme[] }) {
  const [actif, setActif] = useState(programmes[0].id);
  const [q, setQ] = useState("");
  const [niveau, setNiveau] = useState("tous");
  const programme = programmes.find((p) => p.id === actif) ?? programmes[0];
  const niveaux = Array.from(new Set(programme.dispositifs.map((d) => d.niveau)));

  const lignes = useMemo(() => {
    const t = norm(q.trim());
    return programme.dispositifs.filter(
      (d) =>
        (niveau === "tous" || d.niveau === niveau) &&
        (!t || norm(d.code).includes(t) || norm(d.libelle).includes(t)),
    );
  }, [programme, q, niveau]);
  const max = Math.max(1, ...lignes.map((d) => d.projets ?? 0));
  const total = lignes.reduce((n, d) => n + (d.projets ?? 0), 0);
  const avecLibelle = programme.dispositifs.some((d) => d.libelle !== d.code);

  return (
    <section aria-label="Explorer les dispositifs">
      <div className="tabs" role="group" aria-label="Programme">
        {programmes.map((p) => (
          <button
            key={p.id}
            type="button"
            aria-pressed={p.id === actif}
            onClick={() => {
              setActif(p.id);
              setNiveau("tous");
            }}
          >
            <span title={p.libelle}>{COURT[p.id] ?? p.libelle}</span>{" "}
            <span className="muted">({p.dispositifs.length})</span>
          </button>
        ))}
      </div>
      <div className="toolbar">
        <label>
          Rechercher un code ou un libellé
          <input type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder="ex. JCJC, ERC, LabCom" />
        </label>
        {niveaux.length > 1 && (
          <label>
            Niveau
            <select value={niveau} onChange={(e) => setNiveau(e.target.value)}>
              <option value="tous">Tous</option>
              {niveaux.map((n) => (
                <option key={n} value={n}>
                  {n === "partie" ? "Parties de programme" : "Types d'action"}
                </option>
              ))}
            </select>
          </label>
        )}
      </div>
      <p className="muted small" aria-live="polite">
        {fmt(lignes.length)} dispositif{lignes.length > 1 ? "s" : ""}, {fmt(total)} projets dans les sources.
      </p>
      <div className="table-wrap">
        <table>
          <caption className="sr-only">{programme.libelle}</caption>
          <thead>
            <tr>
              <th scope="col">Code</th>
              {avecLibelle && <th scope="col">Libellé</th>}
              <th scope="col" className="num">
                Projets
              </th>
              <th scope="col">
                <span className="sr-only">Part relative</span>
              </th>
              <th scope="col">Années</th>
            </tr>
          </thead>
          <tbody>
            {lignes.map((d) => (
              <tr key={d.code}>
                <td>
                  <code>{d.code}</code>
                </td>
                {avecLibelle && (
                  <td>{d.libelle === d.code ? <span className="muted">libellé non publié</span> : d.libelle}</td>
                )}
                <td className="num">{d.projets === null ? "–" : fmt(d.projets)}</td>
                <td className="bar" aria-hidden="true">
                  <span className="fill" style={{ width: `${(((d.projets ?? 0) / max) * 100).toFixed(1)}%` }} />
                </td>
                <td className="nowrap">{d.debut === null ? "–" : d.debut === d.fin ? d.debut : `${d.debut}–${d.fin}`}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}
