// Encart « Poser une question » (docs/tableau-de-bord.md, section 6) : sans modèle de langage, une phrase à trous
// dont chaque trou est un filtre de la barre commune (grammaire config/questions.yaml). Prépare M8 (D-28).
import Link from "next/link";
import referentiels from "../../data/referentiels.json";
import { ANNEE_MIN, ANNEE_MAX, ROLES, type Filtres } from "@/lib/filtres";
import type { OptionsAffichage } from "@/lib/requetes";
import { groupesDispositifs, groupesPerimetre } from "./BarreFiltres";

type Exemple = { question: string; parametres: Record<string, string>; disponible?: boolean; remarque?: string };
const exemples = referentiels.questions.exemples as unknown as Exemple[];

export default function PoserQuestion({ filtres, options }: { filtres: Filtres; options: OptionsAffichage }) {
  const un = (v: string[]) => (v.length === 1 ? v[0] : "");
  return (
    <section className="question" aria-labelledby="poser-question">
      <h2 id="poser-question">Poser une question</h2>
      <p className="muted small">
        Complétez la phrase : chaque choix est un filtre, la réponse s&apos;ouvre dans la liste des projets avec un lien
        que l&apos;on peut partager.
      </p>
      <form method="get" action="/projets" className="phrase">
        <span>Combien de projets financés par</span>
        <select name="financeur" aria-label="Financeur" defaultValue={un(filtres.financeur)}>
          <option value="">tous les financeurs</option>
          {options.financeurs.map((f) => (
            <option key={f.funder_id} value={f.funder_id}>
              {f.name}
            </option>
          ))}
        </select>
        <span>au titre de</span>
        <select name="dispositif" aria-label="Dispositif" defaultValue={un(filtres.dispositif)}>
          <option value="">tout dispositif</option>
          {groupesDispositifs(options).map(([prog, ds]) => (
            <optgroup key={prog} label={prog}>
              {ds.map((d) => (
                <option key={d.id} value={d.id}>
                  {d.label}
                </option>
              ))}
            </optgroup>
          ))}
        </select>
        <span>, pour</span>
        <select name="perimetre" aria-label="Périmètre" defaultValue={filtres.perimetre}>
          {groupesPerimetre(options).map(([code, g]) => (
            <optgroup key={code} label={g.label}>
              <option value={code}>{code === "GE" ? "le grand établissement" : `toute l'échelle ${code}`}</option>
              {g.noeuds.map((n) => (
                <option key={n.node_code} value={n.node_code}>
                  {n.label}
                </option>
              ))}
            </optgroup>
          ))}
        </select>
        <span>, de</span>
        <input type="number" name="debut" aria-label="Année de début" min={ANNEE_MIN} max={ANNEE_MAX} defaultValue={filtres.debut ?? ""} />
        <span>à</span>
        <input type="number" name="fin" aria-label="Année de fin" min={ANNEE_MIN} max={ANNEE_MAX} defaultValue={filtres.fin ?? ""} placeholder="en cours" />
        <span>, où le périmètre est</span>
        <select name="role" aria-label="Rôle du périmètre" defaultValue={un(filtres.role)}>
          <option value="">dans tout rôle</option>
          {Object.entries(ROLES).map(([k, v]) => (
            <option key={k} value={k}>
              {v}
            </option>
          ))}
        </select>
        <span>, portant sur</span>
        <input type="search" name="q" aria-label="Mots cherchés" defaultValue={filtres.q} placeholder="mots du titre ou du résumé" />
        <span>?</span>
        <button type="submit">Voir la réponse</button>
      </form>

      <h3>Exemples</h3>
      <ul className="exemples">
        {exemples.map((e) => (
          <li key={e.question}>
            {e.disponible === false ? (
              <>
                <span>{e.question}</span> <span className="badge next">à venir</span>
                <span className="muted small"> avec la recherche thématique versionnée</span>
              </>
            ) : (
              <Link href={`/projets?${new URLSearchParams(e.parametres).toString()}`}>{e.question}</Link>
            )}
          </li>
        ))}
      </ul>
    </section>
  );
}
