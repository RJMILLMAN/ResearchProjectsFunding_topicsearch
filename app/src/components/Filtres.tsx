"use client";

// Formulaire de recherche simplifié (docs/tableau-de-bord.md, section 2) : recherche, périmètre en deux temps
// (niveau puis sous-périmètre), laboratoires en recherche déroulante à choix multiple, période, financeur ;
// dispositif, type et rôle repliés sous « Plus de filtres ». Les filtres restent dans l'adresse de la page.
import { useRouter } from "next/navigation";
import { useMemo, useState } from "react";
import { ANNEE_MIN, ANNEE_MAX, ROLES, type Filtres } from "@/lib/filtres";
import type { OptionsAffichage } from "@/lib/requetes";
import CopierLien from "./CopierLien";

type Niveau = "GE" | "GE-NOEUD" | "PE" | "ETAB" | "LABO";
const NIVEAUX: { code: Niveau; libelle: string }[] = [
  { code: "GE", libelle: "Tout le grand établissement" },
  { code: "PE", libelle: "Université (établissement principal)" },
  { code: "ETAB", libelle: "Établissements-composantes" },
  { code: "GE-NOEUD", libelle: "Regroupements du grand établissement" },
  { code: "LABO", libelle: "Laboratoires" },
];

const sansAccent = (s: string) => s.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();

function niveauInitial(perimetre: string[], echelle: (c: string) => string | undefined): Niveau {
  if (perimetre.length === 1 && perimetre[0] === "GE") return "GE";
  const e = perimetre[0] === "LABO" ? "LABO" : echelle(perimetre[0]);
  if (e === "LABO") return "LABO";
  if (perimetre[0] === "PE" || e === "PE") return "PE";
  if (perimetre[0] === "ETAB" || e === "ETAB") return "ETAB";
  return "GE-NOEUD";
}

export default function Filtres({
  action,
  filtres,
  options,
  ignores,
}: {
  action: string;
  filtres: Filtres;
  options: OptionsAffichage;
  ignores: string[];
}) {
  const router = useRouter();
  const echelleDe = useMemo(() => new Map(options.noeuds.map((n) => [n.node_code, n.scale_code])), [options.noeuds]);
  const libelleDe = useMemo(() => new Map(options.noeuds.map((n) => [n.node_code, n.label])), [options.noeuds]);
  const [niveau, setNiveau] = useState<Niveau>(niveauInitial(filtres.perimetre, (c) => echelleDe.get(c)));
  const [sousPerimetre, setSousPerimetre] = useState<string>(
    filtres.perimetre.length === 1 && !filtres.perimetre[0].startsWith("LABO-") ? filtres.perimetre[0] : "",
  );
  const [labos, setLabos] = useState<string[]>(filtres.perimetre.filter((c) => c.startsWith("LABO-")));
  const [saisie, setSaisie] = useState("");
  const noeudsDe = (e: string) => options.noeuds.filter((n) => n.scale_code === e);
  const suggestions = useMemo(() => {
    const q = sansAccent(saisie.trim());
    if (q.length < 2) return [];
    return noeudsDe("LABO")
      .filter((n) => !labos.includes(n.node_code) && sansAccent(n.label).includes(q))
      .slice(0, 8);
  }, [saisie, labos, options.noeuds]);

  function perimetre(): string {
    if (niveau === "GE") return "GE";
    if (niveau === "LABO") return labos.length ? labos.join(",") : "LABO";
    if (niveau === "GE-NOEUD") return sousPerimetre || "GE";
    return sousPerimetre || niveau;
  }

  function envoyer(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const data = new FormData(e.currentTarget);
    data.set("perimetre", perimetre());
    const p = new URLSearchParams();
    for (const [k, v] of data.entries()) {
      const s = String(v).trim();
      if (s && !(k === "perimetre" && s === "GE") && !(k === "debut" && s === String(ANNEE_MIN))) p.set(k, s);
    }
    const q = p.toString();
    router.push(q ? `${action}?${q}` : action);
  }

  const un = (v: string[]) => (v.length === 1 ? v[0] : v.length > 1 ? v.join(",") : "");
  const plus = filtres.dispositif.length + filtres.type.length + filtres.role.length > 0;

  return (
    <section className="filtres" aria-label="Recherche et filtres">
      <form method="get" action={action} onSubmit={envoyer}>
        <div className="recherche">
          <label htmlFor="q" className="sr-only">
            Rechercher
          </label>
          <input id="q" type="search" name="q" defaultValue={filtres.q} placeholder="Rechercher dans les titres, résumés et mots-clés (ex. climat, « imagerie médicale »)" />
          <button type="submit">Rechercher</button>
        </div>

        <div className="toolbar">
          <label>
            Périmètre
            <select value={niveau} onChange={(e) => { setNiveau(e.target.value as Niveau); setSousPerimetre(""); }}>
              {NIVEAUX.map((n) => (
                <option key={n.code} value={n.code}>
                  {n.libelle}
                </option>
              ))}
            </select>
          </label>

          {(niveau === "PE" || niveau === "ETAB" || niveau === "GE-NOEUD") && (
            <label>
              Sous-périmètre
              <select value={sousPerimetre} onChange={(e) => setSousPerimetre(e.target.value)}>
                <option value="">{niveau === "GE-NOEUD" ? "Choisir un regroupement" : "Tous"}</option>
                {noeudsDe(niveau === "GE-NOEUD" ? "GE" : niveau).map((n) => (
                  <option key={n.node_code} value={n.node_code}>
                    {n.label}
                  </option>
                ))}
              </select>
            </label>
          )}

          {niveau === "LABO" && (
            <div className="combo">
              <label htmlFor="labo-saisie">Laboratoires (choix multiple)</label>
              <div className="combo-champ">
                {labos.map((c) => (
                  <span key={c} className="puce">
                    {libelleDe.get(c) ?? c}
                    <button type="button" aria-label={`Retirer ${libelleDe.get(c) ?? c}`} onClick={() => setLabos(labos.filter((x) => x !== c))}>
                      ×
                    </button>
                  </span>
                ))}
                <input
                  id="labo-saisie"
                  type="text"
                  value={saisie}
                  autoComplete="off"
                  role="combobox"
                  aria-expanded={suggestions.length > 0}
                  aria-controls="labo-liste"
                  placeholder={labos.length ? "Ajouter un laboratoire" : "Sigle ou nom (tous si vide)"}
                  onChange={(e) => setSaisie(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" && suggestions[0]) {
                      e.preventDefault();
                      setLabos([...labos, suggestions[0].node_code]);
                      setSaisie("");
                    }
                  }}
                />
              </div>
              {suggestions.length > 0 && (
                <ul id="labo-liste" role="listbox" className="combo-liste">
                  {suggestions.map((n) => (
                    <li key={n.node_code} role="option" aria-selected={false}>
                      <button type="button" onClick={() => { setLabos([...labos, n.node_code]); setSaisie(""); }}>
                        {n.label}
                      </button>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          )}

          <label>
            Année d&apos;appel, de
            <input type="number" name="debut" min={ANNEE_MIN} max={ANNEE_MAX} defaultValue={filtres.debut ?? ""} />
          </label>
          <label>
            à
            <input type="number" name="fin" min={ANNEE_MIN} max={ANNEE_MAX} defaultValue={filtres.fin ?? ""} placeholder="en cours" />
          </label>
          <label>
            Financeur
            <select name="financeur" defaultValue={un(filtres.financeur)}>
              <option value="">Tous</option>
              {options.financeurs.map((f) => (
                <option key={f.funder_id} value={f.funder_id}>
                  {f.name}
                </option>
              ))}
            </select>
          </label>
        </div>

        <details className="plus" open={plus}>
          <summary>Plus de filtres : dispositif, type de projet, rôle</summary>
          <div className="toolbar">
            <label>
              Dispositif
              <select name="dispositif" defaultValue={un(filtres.dispositif)}>
                <option value="">Tous</option>
                {[...new Set(options.dispositifs.map((d) => d.programme ?? "Autres"))].map((prog) => (
                  <optgroup key={prog} label={prog}>
                    {options.dispositifs
                      .filter((d) => (d.programme ?? "Autres") === prog)
                      .map((d) => (
                        <option key={d.id} value={d.id}>
                          {d.niveau === "programme" ? `${d.label} (tout le programme)` : d.label.includes(d.code) ? d.label : `${d.label} · ${d.code}`}
                        </option>
                      ))}
                  </optgroup>
                ))}
              </select>
            </label>
            <label>
              Type de projet
              <select name="type" defaultValue={un(filtres.type)}>
                <option value="">Tous</option>
                {options.types.map((t) => (
                  <option key={t} value={t}>
                    {t}
                  </option>
                ))}
              </select>
            </label>
            <label>
              Rôle du périmètre
              <select name="role" defaultValue={un(filtres.role)}>
                <option value="">Tous</option>
                {Object.entries(ROLES).map(([k, v]) => (
                  <option key={k} value={k}>
                    {v}
                  </option>
                ))}
              </select>
            </label>
          </div>
        </details>

        <div className="actions">
          <button type="submit">Appliquer</button>
          <a href={action}>Réinitialiser</a>
          <CopierLien />
        </div>
        <input type="hidden" name="perimetre" value={perimetre()} />
      </form>
      {ignores.length > 0 && (
        <p className="notice small" role="status">
          Filtres ignorés, valeurs inconnues : {ignores.join(" ; ")}.
        </p>
      )}
    </section>
  );
}
