import Link from "next/link";
import { financeurs, fmt, nbDispositifs, programmes, sources } from "@/lib/data";

const ETAPES = [
  { etat: "done", libelle: "Fait", titre: "Référentiels", texte: "Périmètre de l'Université Paris-Saclay, financeurs, dispositifs." },
  { etat: "now", libelle: "En cours", titre: "Collecte des projets", texte: "ANR, Commission européenne et scanR : collecte prête, chargement en base à venir." },
  { etat: "now", libelle: "En cours", titre: "Tableau de bord", texte: "Première version : dispositifs, méthode et sources. Vues par périmètre et par financeur ensuite." },
  { etat: "next", libelle: "Ensuite", titre: "Thématiques et exports", texte: "Recherche plein texte, cas d'usage handicap, exports PNG et PowerPoint." },
];

export default function Accueil() {
  const projetsSources = programmes.reduce(
    (n, p) => n + p.dispositifs.filter((d) => d.niveau === "partie").reduce((m, d) => m + (d.projets ?? 0), 0),
    0,
  );
  return (
    <>
      <h1>Projets de recherche financés</h1>
      <p className="lead">
        Recenser les projets de recherche financés, les dédoublonner et les rattacher aux laboratoires, à partir de
        données ouvertes. Premier établissement&nbsp;: l&apos;<span className="nowrap">Université Paris-Saclay</span>.
      </p>
      <p className="notice">
        <strong>Version de démonstration.</strong> La collecte des projets est prête mais pas encore chargée&nbsp;:
        aucun projet du périmètre n&apos;est affiché pour l&apos;instant. Les chiffres ci-dessous décrivent les
        référentiels et les sources.
      </p>

      <div className="cards">
        <div className="card">
          <div className="value">{sources.length}</div>
          <div className="label">
            <Link href="/sources">sources ouvertes</Link> pour la première collecte
          </div>
        </div>
        <div className="card">
          <div className="value">{financeurs.length}</div>
          <div className="label">financeurs au référentiel</div>
        </div>
        <div className="card">
          <div className="value">{fmt(nbDispositifs)}</div>
          <div className="label">
            <Link href="/dispositifs">dispositifs</Link> (ANR, Horizon 2020, Horizon Europe)
          </div>
        </div>
        <div className="card">
          <div className="value">{fmt(projetsSources)}</div>
          <div className="label">projets dans les fichiers sources, tous établissements confondus</div>
        </div>
      </div>

      <h2>Premier cas d&apos;usage&nbsp;: la recherche sur le handicap</h2>
      <p className="prose">
        Retrouver les projets de recherche liés au handicap pour l&apos;
        <span className="nowrap">Université Paris-Saclay</span>, avec la même définition que le recensement des
        publications déjà réalisé (sept blocs de termes, recherche dans les titres, mots-clés et résumés). La liste
        sera consultable et exportable dès que les projets seront chargés.
      </p>

      <h2>Avancement</h2>
      <ol className="steps">
        {ETAPES.map((e) => (
          <li key={e.titre}>
            <span className={`badge ${e.etat}`}>{e.libelle}</span>
            <span>
              <strong>{e.titre}.</strong> {e.texte}
            </span>
          </li>
        ))}
      </ol>

      <h2>Période couverte</h2>
      <dl className="facts">
        <dt>ANR</dt>
        <dd>depuis 2010</dd>
        <dt>Union européenne</dt>
        <dd>depuis 2014 (Horizon 2020, Horizon Europe)</dd>
      </dl>
      <p className="muted small">
        Les choix de méthode et leurs effets sont détaillés sur la page <Link href="/methode">Méthode</Link>.
      </p>
    </>
  );
}
