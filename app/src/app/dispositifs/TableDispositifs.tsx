"use client";

// Table des dispositifs de la sélection : recherche dans les libellés, codes, familles et programmes (sans tenir compte
// des accents), filtre par financeur, tri par colonne, export CSV. Le code mène à la page Projets filtrée.
import Link from "next/link";
import { useMemo, useState } from "react";

export type Rang = {
  id: string;
  libelle: string;
  code: string | null;
  famille: string;
  financeur: string;
  programme: string;
  debut: number | null;
  fin: number | null;
  n_projets: number;
  n_participations: number;
  aide: number | null;
  href: string | null;
};

type Colonne = "libelle" | "financeur" | "annees" | "n_projets" | "n_participations" | "aide";
const fmt = (n: number) => new Intl.NumberFormat("fr-FR").format(n);
const meur = (v: number | null) =>
  v === null ? "non publiée" : `${new Intl.NumberFormat("fr-FR", { maximumFractionDigits: 1 }).format(v / 1e6)} M€`;
const sansAccent = (s: string) => s.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();

export default function TableDispositifs({ lignes }: { lignes: Rang[] }) {
  const [texte, setTexte] = useState("");
  const [financeur, setFinanceur] = useState("");
  const [tri, setTri] = useState<{ col: Colonne; desc: boolean }>({ col: "n_projets", desc: true });
  const financeurs = useMemo(() => [...new Set(lignes.map((l) => l.financeur))], [lignes]);

  const visibles = useMemo(() => {
    const mots = sansAccent(texte).split(/\s+/).filter(Boolean);
    const garde = lignes.filter(
      (l) =>
        (!financeur || l.financeur === financeur) &&
        mots.every((m) => sansAccent(`${l.libelle} ${l.code ?? ""} ${l.famille} ${l.programme}`).includes(m)),
    );
    const val = (l: Rang): number | string =>
      tri.col === "libelle" ? sansAccent(l.libelle) : tri.col === "financeur" ? l.financeur : tri.col === "annees" ? (l.debut ?? 0) : (l[tri.col] ?? -1);
    return [...garde].sort((a, b) => {
      const x = val(a);
      const y = val(b);
      const c = typeof x === "number" && typeof y === "number" ? x - y : String(x).localeCompare(String(y), "fr");
      return tri.desc ? -c : c;
    });
  }, [lignes, texte, financeur, tri]);

  function exporter() {
    const entete = ["Dispositif", "Code", "Famille", "Financeur", "Programme", "Première année", "Dernière année", "Projets", "Participations du périmètre", "Aide reçue (euros)"];
    const echap = (v: string | number | null) => {
      const s = v === null ? "" : String(v);
      return /[";\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
    };
    const corps = visibles.map((l) =>
      [l.libelle, l.code, l.famille, l.financeur, l.programme, l.debut, l.fin, l.n_projets, l.n_participations, l.aide === null ? null : Math.round(l.aide)]
        .map(echap)
        .join(";"),
    );
    const blob = new Blob(["﻿" + [entete.join(";"), ...corps].join("\r\n")], { type: "text/csv" });
    const a = document.createElement("a");
    a.download = "dispositifs.csv";
    a.href = URL.createObjectURL(blob);
    a.click();
  }

  const entete = (col: Colonne, libelle: string, num = false) => (
    <th scope="col" className={num ? "num" : undefined} aria-sort={tri.col === col ? (tri.desc ? "descending" : "ascending") : "none"}>
      <button type="button" className="tri" onClick={() => setTri({ col, desc: tri.col === col ? !tri.desc : num })}>
        {libelle}
        {tri.col === col ? (tri.desc ? " ↓" : " ↑") : ""}
      </button>
    </th>
  );

  return (
    <>
      <div className="toolbar table-outils">
        <label>
          Rechercher un dispositif
          <input type="search" value={texte} onChange={(e) => setTexte(e.target.value)} placeholder="Libellé, code, programme (ex. ERC, JCJC, générique)" />
        </label>
        {financeurs.length > 1 && (
          <label>
            Financeur
            <select value={financeur} onChange={(e) => setFinanceur(e.target.value)}>
              <option value="">Tous</option>
              {financeurs.map((x) => (
                <option key={x} value={x}>
                  {x}
                </option>
              ))}
            </select>
          </label>
        )}
        <button type="button" className="lien" onClick={exporter}>
          Exporter la table (CSV)
        </button>
        <span className="muted small" role="status">
          {fmt(visibles.length)} dispositif{visibles.length > 1 ? "s" : ""} affiché{visibles.length > 1 ? "s" : ""}
        </span>
      </div>
      <div className="table-wrap">
        <table>
          <thead>
            <tr>
              {entete("libelle", "Dispositif")}
              <th scope="col">Code</th>
              {entete("financeur", "Financeur et programme")}
              {entete("annees", "Années d'appel")}
              {entete("n_projets", "Projets", true)}
              {entete("n_participations", "Participations", true)}
              {entete("aide", "Aide reçue", true)}
            </tr>
          </thead>
          <tbody>
            {visibles.map((l) => (
              <tr key={l.id || "aucun"}>
                <td>
                  {l.libelle}
                  {l.famille !== l.libelle && <div className="small muted">Famille : {l.famille}</div>}
                </td>
                <td>{l.href ? <Link href={l.href} title="Voir les projets de ce dispositif">{l.code ?? l.id}</Link> : <span className="muted">—</span>}</td>
                <td>
                  {l.financeur}
                  <div className="small muted">{l.programme}</div>
                </td>
                <td>{l.debut === null ? "" : l.debut === l.fin ? l.debut : `${l.debut}-${l.fin}`}</td>
                <td className="num">{l.href ? <Link href={l.href}>{fmt(l.n_projets)}</Link> : fmt(l.n_projets)}</td>
                <td className="num">{fmt(l.n_participations)}</td>
                <td className="num">{meur(l.aide)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
}
