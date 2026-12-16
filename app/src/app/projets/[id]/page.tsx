// Fiche projet, sur le modèle des pages projets de l'ANR (S12, ex. https://anr.fr/ProjetIA-22-PETQ-0006) : titre,
// mots-clés, résumé, informations générales, consortium (organisations, jamais de personnes), liens utiles et
// provenance. Chiffres clés et répartition de l'aide quand la source la publie par partenaire.
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import AssistantAVenir from "@/components/AssistantAVenir";
import Graphique, { type Point } from "@/components/Graphique";
import Info from "@/components/Info";
import { PRUNE } from "@/lib/couleurs";
import { fmt } from "@/lib/data";
import { eur, meur, pct, raisonIndisponible } from "@/lib/page";
import { fiche, type Fiche } from "@/lib/requetes";
import { champFr } from "@/lib/openalex";
import { NOTE_AIDE } from "@/lib/vue";

type Params = Promise<{ id: string }>;
const GRIS = "#9aa5b1";

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  return { title: decodeURIComponent((await params).id) };
}

// Liens publics construits depuis l'identifiant du financeur (catalogue : S12 ANR, S27 CORDIS, S06 HAL)
function liens(p: Fiche["projet"]): { libelle: string; href: string }[] {
  const code = p.project_id.split(":").slice(1).join(":");
  const out: { libelle: string; href: string }[] = [];
  if (p.funder_id === "ANR" && /^ANR-\d{2}-/.test(code)) {
    const pia = p.programme === "PIA / France 2030";
    out.push({
      libelle: "Fiche du projet sur le site de l'ANR",
      href: pia ? `https://anr.fr/ProjetIA-${code.replace(/^ANR-/, "")}` : `https://anr.fr/Projet-${code}`,
    });
    out.push({
      libelle: "Publications déposées dans HAL qui citent le projet",
      href: `https://hal.science/search/index/?q=${encodeURIComponent(`anrProjectReference_s:"${code}"`)}`,
    });
  }
  if (p.funder_id === "EC" && /^\d+$/.test(code)) {
    out.push({ libelle: "Fiche du projet sur CORDIS", href: `https://cordis.europa.eu/project/id/${code}` });
  }
  if (p.grant_doi) out.push({ libelle: `DOI du financement : ${p.grant_doi}`, href: `https://doi.org/${p.grant_doi}` });
  return out;
}

function duree(debut: string | null, fin: string | null): string | null {
  if (!debut || !fin) return null;
  const [jd, md, ad] = debut.split("/").map(Number);
  const [jf, mf, af] = fin.split("/").map(Number);
  const mois = (af - ad) * 12 + (mf - md) + (jf >= jd ? 1 : 0);
  return mois > 0 ? `${mois} mois` : null;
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
  const code = p.project_id.split(":").slice(1).join(":");
  const parts = fp.participations;
  const duPerimetre = parts.filter((a) => a.perimetre);
  const aidePerimetre = duPerimetre.reduce((s, a) => s + (a.funded_amount ?? 0), 0);
  const avecAide = parts.filter((a) => a.funded_amount !== null && a.funded_amount > 0);
  const coordinateur = parts.find((a) => a.role === "coordinateur");
  const pAide: Point[] = avecAide.map((a, i) => ({
    cle: String(i),
    libelle:
      (a.laboratoires && a.laboratoires !== a.organisation ? `${a.laboratoires} (${a.organisation})` : a.organisation) +
      (a.aide_source_defaut ? " · scanR" : ""),
    valeur: Math.round(a.funded_amount ?? 0),
    couleur: a.perimetre ? PRUNE : GRIS,
  }));
  // Garde : la somme des aides publiées pour le périmètre ne peut pas dépasser l'aide totale du projet
  const partCoherente = !!p.aide_totale && aidePerimetre > 0 && aidePerimetre <= p.aide_totale * 1.001;
  const incoherente = !!p.aide_totale && aidePerimetre > p.aide_totale * 1.001;
  const d = duree(p.start_date, p.end_date);
  const motsCles = [...(p.keywords ?? []), ...(p.funder_classification ?? []).map((c) => c.replace(/\*$/, ""))];
  const ls = liens(p);

  return (
    <div className="page-outils">
      <article className="principal fiche">
        <p className="small">
          <Link href="/projets">← Liste des projets</Link>
        </p>
        <p className="surtitre">
          {p.financeur ?? p.funder_id}
          {p.programme ? ` · ${p.programme}` : ""}
          {p.call_year ? ` · appel ${p.call_year}` : ""}
        </p>
        <h1>{p.title || p.acronym || p.project_id}</h1>
        {p.acronym && <p className="lead">{p.acronym}</p>}
        {p.title_en && p.title_en !== p.title && <p className="muted">{p.title_en}</p>}
        {motsCles.length > 0 && (
          <ul className="mots-cles" aria-label="Mots-clés et classement du financeur">
            {motsCles.map((m) => (
              <li key={m}>{m}</li>
            ))}
          </ul>
        )}

        <div className="cards">
          <div className="card">
            <div className="value">{meur(p.aide_totale)}</div>
            <div className="label">aide totale du projet, tous partenaires</div>
          </div>
          <div className="card">
            <div className="value">{fmt(parts.length)}</div>
            <div className="label">partenaires, dont {fmt(duPerimetre.length)} du périmètre Paris-Saclay</div>
          </div>
          <div className="card">
            <div className="value">{duPerimetre.some((a) => a.funded_amount !== null) ? meur(aidePerimetre) : "non publiée"}</div>
            <div className="label">
              aide reçue par le périmètre
              {partCoherente && p.aide_totale ? `, ${pct(aidePerimetre, p.aide_totale)} du projet` : ""}
            </div>
          </div>
          <div className="card">
            <div className="value">{d ?? p.call_year ?? "?"}</div>
            <div className="label">{d ? "de durée" : "année d'appel (durée non publiée)"}</div>
          </div>
        </div>

        {fp.themes.length > 0 && (
          <section aria-labelledby="themes">
            <h2 id="themes">
              Thèmes (taxonomie OpenAlex){" "}
              <Info libelle="Thèmes OpenAlex">
                Thèmes calculés d&apos;après le titre, les mots-clés et le résumé : similarité avec les 4 516 thèmes
                d&apos;OpenAlex (méthode crisalid-taxi, modèle multilingual-e5-small), au plus trois au-dessus du seuil
                (D-32). Libellés en anglais, tels que publiés par OpenAlex.
              </Info>
            </h2>
            <ol className="themes-projet">
              {fp.themes.map((t) => (
                <li key={t.label}>
                  <strong>{t.label}</strong>
                  <span className="small muted">
                    {" "}
                    · {champFr(t.field)} · {t.subfield} · similarité {t.score.toFixed(2).replace(".", ",")}
                  </span>
                </li>
              ))}
            </ol>
          </section>
        )}

        {p.abstract && (
          <section aria-labelledby="resume">
            <h2 id="resume">Résumé</h2>
            <p className="prose">{p.abstract}</p>
            {p.abstract_en && (
              <details>
                <summary className="small">Résumé en anglais</summary>
                <p className="prose" lang="en">
                  {p.abstract_en}
                </p>
              </details>
            )}
          </section>
        )}

        <section aria-labelledby="infos">
          <h2 id="infos">Informations générales</h2>
          <dl className="facts">
            <dt>Référence</dt>
            <dd>{code}</dd>
            <dt>Financeur</dt>
            <dd>{p.financeur ?? p.funder_id}</dd>
            <dt>Dispositif</dt>
            <dd>
              {p.dispositif ?? "non publié par la source"}
              {p.dispositif_code && p.dispositif && !p.dispositif.includes(p.dispositif_code) && (
                <span className="muted small"> · code {p.dispositif_code}</span>
              )}
              {p.instrument_detail ? ` · ${p.instrument_detail}` : ""}
            </dd>
            <dt>Année d&apos;appel</dt>
            <dd>{p.call_year ?? "non publiée"}</dd>
            <dt>Dates</dt>
            <dd>
              {p.start_date ? `début ${p.start_date}` : "début non publié"}, {p.end_date ? `fin ${p.end_date}` : "fin non publiée par la source"}
              {p.funder_id === "ANR" && !p.end_date && (
                <>
                  {" "}
                  <Info libelle="Date de fin ANR">
                    Les jeux de données ouverts de l&apos;ANR ne publient pas la date de fin des projets : la durée se lit sur
                    la fiche du site de l&apos;ANR.
                  </Info>
                </>
              )}
            </dd>
            <dt>Aide totale</dt>
            <dd>
              {eur(p.aide_totale)}
              {p.cout_total ? <span className="muted small"> · coût total {eur(p.cout_total)}</span> : null}
            </dd>
            <dt>Organisation coordinatrice</dt>
            <dd>{coordinateur ? coordinateur.laboratoires ?? coordinateur.organisation : "non publiée"}</dd>
          </dl>
        </section>

        {fp.centre && (
          <p className="notice small">
            Un centre d&apos;organisme national implanté sur le site participe à ce projet sans laboratoire identifié : il est
            compté à part du périmètre (D-21, D-27).
          </p>
        )}

        <section aria-labelledby="consortium">
          <h2 id="consortium">
            Consortium{" "}
            <Info libelle="Partenaires">
              Organisations partenaires telles que publiées par le financeur, sans nom de personne. Le laboratoire est indiqué
              quand le rattachement au périmètre est établi par un identifiant ; sinon la participation reste en revue.
            </Info>
          </h2>
          {incoherente && (
            <p className="notice small">
              La somme des aides publiées pour les partenaires du périmètre dépasse l&apos;aide totale du projet : une
              même aide peut être publiée pour une tutelle et pour son laboratoire. La part du périmètre n&apos;est pas
              calculée.
            </p>
          )}
          {pAide.length > 1 && (
            <Graphique
              titre="Aide reçue par partenaire (en prune : partenaires du périmètre Paris-Saclay ; en gris : les autres)"
              sousTitre={
                partCoherente && p.aide_totale ? `Le périmètre reçoit ${pct(aidePerimetre, p.aide_totale)} de l'aide` : undefined
              }
              fichier={`aide-par-partenaire-${code.toLowerCase()}`}
              source={`Source : ${fp.sources.map((s) => s.source_id).join(", ")} · ${code}${
                parts.some((a) => a.aide_source_defaut) ? " · montants marqués « scanR » : repris de scanR (D-33)" : ""
              }`}
              types={["barres"]}
              points={pAide}
              max={15}
              euros
            />
          )}
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th scope="col">Partenaire</th>
                  <th scope="col">Rôle</th>
                  <th scope="col" className="num">
                    Aide reçue <Info libelle="Source du montant">{NOTE_AIDE}</Info>
                  </th>
                  <th scope="col">Sources</th>
                </tr>
              </thead>
              <tbody>
                {parts.map((a, i) => (
                  <tr key={i}>
                    <td>
                      {a.perimetre && <span className="badge now">Paris-Saclay</span>} {a.laboratoires ?? a.organisation}
                      {a.laboratoires && a.laboratoires !== a.organisation && <div className="small muted">{a.organisation}</div>}
                    </td>
                    <td>{a.role ?? ""}</td>
                    <td className="num">
                      {eur(a.funded_amount)}
                      {a.aide_source_defaut && <div className="small muted">scanR</div>}
                    </td>
                    <td className="small">{(a.source_ids ?? []).join(", ")}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        {ls.length > 0 && (
          <section aria-labelledby="liens">
            <h2 id="liens">Liens utiles</h2>
            <ul>
              {ls.map((l) => (
                <li key={l.href}>
                  <a href={l.href} rel="noopener" target="_blank">
                    {l.libelle}
                  </a>
                </li>
              ))}
            </ul>
          </section>
        )}

        <section aria-labelledby="provenance">
          <h2 id="provenance">Provenance</h2>
          <ul className="small">
            {fp.sources.map((s) => (
              <li key={`${s.source_id}|${s.source_record_id}`}>
                <Link href={`/sources#${s.source_id}`}>{s.source_id}</Link>, enregistrement {s.source_record_id}, lu le {s.fetched_at}
              </li>
            ))}
          </ul>
        </section>
      </article>
      <AssistantAVenir page="Projets" />
    </div>
  );
}
