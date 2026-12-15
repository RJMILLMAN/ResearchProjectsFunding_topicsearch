// Barre de filtres commune (docs/tableau-de-bord.md, section 2) : formulaire GET, utilisable sans JavaScript.
// Les filtres s'écrivent dans l'adresse de la page, qui se partage telle quelle.
import Link from "next/link";
import { ANNEE_MIN, ANNEE_MAX, ROLES, type Filtres } from "@/lib/filtres";
import type { OptionsAffichage } from "@/lib/requetes";
import CopierLien from "./CopierLien";

// Plusieurs valeurs venues de l'adresse : une option qui les garde ensemble, pour ne pas les perdre au renvoi
function Multiple({ valeurs, libelle }: { valeurs: string[]; libelle: (v: string) => string }) {
  if (valeurs.length < 2) return null;
  return <option value={valeurs.join(",")}>{valeurs.map(libelle).join(", ")}</option>;
}

export function groupesPerimetre(o: OptionsAffichage) {
  const echelles = new Map<string, { label: string; noeuds: OptionsAffichage["noeuds"] }>();
  for (const n of o.noeuds) {
    if (!echelles.has(n.scale_code)) echelles.set(n.scale_code, { label: n.scale_label, noeuds: [] });
    echelles.get(n.scale_code)!.noeuds.push(n);
  }
  return [...echelles.entries()];
}

export function groupesDispositifs(o: OptionsAffichage) {
  const g = new Map<string, OptionsAffichage["dispositifs"]>();
  for (const d of o.dispositifs) {
    const k = d.programme ?? "Autres";
    if (!g.has(k)) g.set(k, []);
    g.get(k)!.push(d);
  }
  return [...g.entries()];
}

export default function BarreFiltres({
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
  const nomFinanceur = (c: string) => options.financeurs.find((f) => f.funder_id === c)?.name ?? c;
  const nomDispositif = (c: string) => options.dispositifs.find((d) => d.id === c)?.label ?? c;
  const unique = (v: string[]) => (v.length === 1 ? v[0] : v.length > 1 ? v.join(",") : "");
  return (
    <section className="filtres" aria-label="Filtres">
      <form method="get" action={action} className="toolbar">
        <label>
          Périmètre
          <select name="perimetre" defaultValue={filtres.perimetre}>
            {groupesPerimetre(options).map(([code, g]) => (
              <optgroup key={code} label={g.label}>
                <option value={code}>{code === "GE" ? "Tout le grand établissement (GE)" : `Toute l'échelle ${code}`}</option>
                {g.noeuds.map((n) => (
                  <option key={n.node_code} value={n.node_code}>
                    {n.label}
                  </option>
                ))}
              </optgroup>
            ))}
          </select>
        </label>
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
          <select name="financeur" defaultValue={unique(filtres.financeur)}>
            <option value="">Tous</option>
            <Multiple valeurs={filtres.financeur} libelle={nomFinanceur} />
            {options.financeurs.map((f) => (
              <option key={f.funder_id} value={f.funder_id}>
                {f.name}
              </option>
            ))}
          </select>
        </label>
        <label>
          Dispositif
          <select name="dispositif" defaultValue={unique(filtres.dispositif)}>
            <option value="">Tous</option>
            <Multiple valeurs={filtres.dispositif} libelle={nomDispositif} />
            {groupesDispositifs(options).map(([prog, ds]) => (
              <optgroup key={prog} label={prog}>
                {ds.map((d) => (
                  <option key={d.id} value={d.id}>
                    {d.niveau === "programme"
                      ? `${d.label} (tout le programme)`
                      : d.label.includes(d.code)
                        ? d.label
                        : `${d.label} · ${d.code}`}
                  </option>
                ))}
              </optgroup>
            ))}
          </select>
        </label>
        <label>
          Type de projet
          <select name="type" defaultValue={unique(filtres.type)}>
            <option value="">Tous</option>
            <Multiple valeurs={filtres.type} libelle={(t) => t} />
            {options.types.map((t) => (
              <option key={t} value={t}>
                {t}
              </option>
            ))}
          </select>
        </label>
        <label>
          Rôle du périmètre
          <select name="role" defaultValue={unique(filtres.role)}>
            <option value="">Tous</option>
            <Multiple valeurs={filtres.role} libelle={(r) => ROLES[r] ?? r} />
            {Object.entries(ROLES).map(([k, v]) => (
              <option key={k} value={k}>
                {v}
              </option>
            ))}
          </select>
        </label>
        <label className="large">
          Mots du titre ou du résumé
          <input type="search" name="q" defaultValue={filtres.q} placeholder="ex. climat, « imagerie médicale »" />
        </label>
        <div className="actions">
          <button type="submit">Appliquer</button>
          <Link href={action}>Réinitialiser</Link>
          <CopierLien />
        </div>
      </form>
      {ignores.length > 0 && (
        <p className="notice small" role="status">
          Filtres ignorés, valeurs inconnues : {ignores.join(" ; ")}.
        </p>
      )}
      {filtres.dispositif.length + filtres.type.length > 0 && (
        <p className="muted small">
          Un filtre de dispositif ou de type écarte les projets dont la source ne publie pas de dispositif (DIM
          Île-de-France, INCa, ANSES).
        </p>
      )}
    </section>
  );
}
