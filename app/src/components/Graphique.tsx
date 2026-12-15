"use client";

// Graphique au choix (barres, courbe, anneau) sur le modèle des diapositives institutionnelles : titre-message,
// sous-titre, note de source. SVG sans dépendance ; survol avec infobulle, légende, vue « données », export PNG (M3.5).
// Couleurs : une teinte (prune de la charte) pour une série ; pour plusieurs entités, palette catégorielle validée
// assignée par entité (jamais par rang).
import Link from "next/link";
import { useId, useMemo, useRef, useState } from "react";

export type Point = { cle: string; libelle: string; valeur: number; href?: string | null; couleur?: string };
export type Courbe = { nom: string; couleur: string; points: { x: number; y: number }[] };
export type TypeGraphique = "barres" | "courbe" | "anneau";

export const PRUNE = "#63003C";
const ENCRE = "#313E48";
const GRILLE = "#E4E7EB";
const NOMS: Record<TypeGraphique, string> = { barres: "Barres", courbe: "Évolution", anneau: "Anneau" };
const fmt = (n: number) => new Intl.NumberFormat("fr-FR").format(n);

type Props = {
  titre: string;
  sousTitre?: string;
  source: string;
  types: TypeGraphique[];
  points: Point[];
  courbes?: Courbe[];
  temporel?: boolean; // barres verticales dans l'ordre chronologique
  max?: number; // nombre de barres affichées
  euros?: boolean; // valeurs en euros (fiche projet) au lieu d'un nombre de projets
};

export default function Graphique({ titre, sousTitre, source, types, points, courbes, temporel, max = 12, euros = false }: Props) {
  const [type, setType] = useState<TypeGraphique>(types[0]);
  const [survol, setSurvol] = useState<string | null>(null);
  const svgRef = useRef<SVGSVGElement>(null);
  const id = useId();
  const visibles = useMemo(() => (temporel ? points : points.slice(0, max)), [points, temporel, max]);

  function exporterPng() {
    const svg = svgRef.current;
    if (!svg) return;
    const clone = svg.cloneNode(true) as SVGSVGElement;
    clone.setAttribute("xmlns", "http://www.w3.org/2000/svg");
    // La feuille de style ne suit pas le SVG sérialisé : police posée sur la racine
    clone.setAttribute("font-family", '"Open Sans", system-ui, sans-serif');
    const { width, height } = svg.viewBox.baseVal;
    const entete = 46;
    // Légende des courbes (absente du SVG) et note de source repliée sur la largeur de l'image
    const legende = type === "courbe" && courbes?.length ? courbes : [];
    const mesure = document.createElement("canvas").getContext("2d");
    const lignesSource: string[] = [];
    if (mesure) {
      mesure.font = "10px system-ui, sans-serif";
      let ligne = "";
      for (const mot of source.split(" ")) {
        const essai = ligne ? `${ligne} ${mot}` : mot;
        if (mesure.measureText(essai).width > width - 16 && ligne) {
          lignesSource.push(ligne);
          ligne = mot;
        } else ligne = essai;
      }
      if (ligne) lignesSource.push(ligne);
    }
    const hLegende = legende.length ? 20 * legende.length + 6 : 0;
    const pied = hLegende + 14 * lignesSource.length + 12;
    const img = new Image();
    img.onload = () => {
      const echelle = 2;
      const c = document.createElement("canvas");
      c.width = width * echelle;
      c.height = (height + entete + pied) * echelle;
      const ctx = c.getContext("2d");
      if (!ctx) return;
      ctx.scale(echelle, echelle);
      ctx.fillStyle = "#fff";
      ctx.fillRect(0, 0, width, height + entete + pied);
      ctx.fillStyle = ENCRE;
      ctx.font = "bold 15px system-ui, sans-serif";
      ctx.fillText(titre, 8, 20);
      ctx.fillStyle = PRUNE;
      ctx.font = "12px system-ui, sans-serif";
      if (sousTitre) ctx.fillText(sousTitre, 8, 38);
      ctx.drawImage(img, 0, entete, width, height);
      legende.forEach((l, i) => {
        const y = height + entete + 6 + i * 20;
        ctx.fillStyle = l.couleur;
        ctx.fillRect(8, y, 11, 11);
        ctx.fillStyle = ENCRE;
        ctx.font = "12px system-ui, sans-serif";
        ctx.fillText(l.nom, 26, y + 10);
      });
      ctx.fillStyle = ENCRE;
      ctx.font = "10px system-ui, sans-serif";
      lignesSource.forEach((l, i) => ctx.fillText(l, 8, height + entete + hLegende + 14 + i * 14));
      const a = document.createElement("a");
      a.download = `${titre.toLowerCase().replace(/[^a-z0-9]+/gi, "-").slice(0, 60)}.png`;
      a.href = c.toDataURL("image/png");
      a.click();
    };
    img.src = "data:image/svg+xml;charset=utf-8," + encodeURIComponent(new XMLSerializer().serializeToString(clone));
  }

  return (
    <figure className="graphique" aria-labelledby={`${id}-t`}>
      <div className="graphique-entete">
        <div>
          <figcaption id={`${id}-t`} className="graphique-titre">
            {titre}
          </figcaption>
          {sousTitre && <p className="graphique-sous-titre">{sousTitre}</p>}
        </div>
        <div className="graphique-outils">
          {types.length > 1 && (
            <div className="bascule" role="group" aria-label="Type de graphique">
              {types.map((t) => (
                <button key={t} type="button" aria-pressed={t === type} onClick={() => setType(t)}>
                  {NOMS[t]}
                </button>
              ))}
            </div>
          )}
          <button type="button" className="lien" onClick={exporterPng} title="Télécharger l'image (PNG)">
            PNG
          </button>
        </div>
      </div>

      {points.length === 0 ? (
        <p className="muted small">Aucun projet pour ces filtres.</p>
      ) : type === "anneau" ? (
        <Anneau points={visibles} svgRef={svgRef} survol={survol} setSurvol={setSurvol} />
      ) : type === "courbe" && courbes ? (
        <Lignes courbes={courbes} svgRef={svgRef} />
      ) : temporel ? (
        <Colonnes points={visibles} svgRef={svgRef} survol={survol} setSurvol={setSurvol} />
      ) : (
        <Barres points={visibles} svgRef={svgRef} survol={survol} setSurvol={setSurvol} euros={euros} />
      )}

      <p className="graphique-source">{source}</p>
      <details className="graphique-donnees">
        <summary>Voir les données</summary>
        <table>
          <thead>
            <tr>
              <th scope="col">Libellé</th>
              <th scope="col" className="num">
                {euros ? "Aide" : "Projets"}
              </th>
            </tr>
          </thead>
          <tbody>
            {points.map((p) => (
              <tr key={p.cle || p.libelle}>
                <td>{p.href ? <Link href={p.href}>{p.libelle}</Link> : p.libelle}</td>
                <td className="num">{valeurCourte(p.valeur, euros)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </details>
    </figure>
  );
}

type SousProps = {
  points: Point[];
  svgRef: React.RefObject<SVGSVGElement | null>;
  survol: string | null;
  setSurvol: (c: string | null) => void;
  euros?: boolean;
};

// Valeur affichée et texte d'accessibilité : « 3 projets », « 1 projet » ou « 250 000 € »
const valeurCourte = (v: number, euros?: boolean) => (euros ? `${fmt(v)} €` : fmt(v));
const valeurLongue = (v: number, euros?: boolean) => (euros ? `${fmt(v)} €` : `${fmt(v)} projet${v > 1 ? "s" : ""}`);

function couper(t: string, n: number) {
  return t.length > n ? `${t.slice(0, n - 1)}…` : t;
}

// Barres horizontales triées, valeur en bout de barre (modèle des diapositives) ; un clic applique le filtre
function Barres({ points, svgRef, survol, setSurvol, euros }: SousProps) {
  const L = 460;
  const gauche = 160;
  const h = 26;
  const H = points.length * h + 8;
  const max = Math.max(1, ...points.map((p) => p.valeur));
  const largeur = L - gauche - (euros ? 90 : 56);
  return (
    <svg ref={svgRef} viewBox={`0 0 ${L} ${H}`} role="img" aria-label="Diagramme en barres" className="graphique-svg">
      {points.map((p, i) => {
        const y = 4 + i * h;
        const w = Math.max(2, (p.valeur / max) * largeur);
        const actif = survol === p.cle;
        const corps = (
          <g
            onMouseEnter={() => setSurvol(p.cle)}
            onMouseLeave={() => setSurvol(null)}
            onFocus={() => setSurvol(p.cle)}
            onBlur={() => setSurvol(null)}
          >
            <title>{`${p.libelle} : ${valeurLongue(p.valeur, euros)}`}</title>
            <rect x={0} y={y} width={L} height={h} fill="transparent" />
            <text x={gauche - 8} y={y + h / 2 + 4} textAnchor="end" fontSize="12" fill={ENCRE}>
              {couper(p.libelle, 25)}
            </text>
            <rect x={gauche} y={y + 6} width={w} height={h - 12} rx={4} fill={p.couleur ?? PRUNE} opacity={survol && !actif ? 0.45 : 1} />
            <text x={gauche + w + 6} y={y + h / 2 + 4} fontSize="12" fill={ENCRE} fontWeight={actif ? 700 : 400}>
              {valeurCourte(p.valeur, euros)}
            </text>
          </g>
        );
        return p.href ? (
          <a key={p.cle || p.libelle} href={p.href} aria-label={`${p.libelle} : ${valeurLongue(p.valeur, euros)}`}>
            {corps}
          </a>
        ) : (
          <g key={p.cle || p.libelle}>{corps}</g>
        );
      })}
    </svg>
  );
}

// Colonnes chronologiques (années), étiquette de valeur au survol et aux extrémités
function Colonnes({ points, svgRef, survol, setSurvol }: SousProps) {
  const L = 460;
  const H = 230;
  const bas = 200;
  const haut = 20;
  const n = points.length;
  const pas = (L - 40) / Math.max(1, n);
  const max = Math.max(1, ...points.map((p) => p.valeur));
  const imax = points.findIndex((p) => p.valeur === max);
  return (
    <svg ref={svgRef} viewBox={`0 0 ${L} ${H}`} role="img" aria-label="Diagramme en colonnes" className="graphique-svg">
      <line x1={20} x2={L - 20} y1={bas} y2={bas} stroke={GRILLE} />
      {points.map((p, i) => {
        const w = Math.min(pas * 0.6, 44);
        const x = 20 + i * pas + (pas - w) / 2;
        const hgt = Math.max(2, ((bas - haut) * p.valeur) / max);
        const actif = survol === p.cle;
        const etiquette = actif || i === imax || i === n - 1;
        const annee = n <= 8 || i % Math.ceil(n / 8) === 0 || i === n - 1;
        const corps = (
          <g onMouseEnter={() => setSurvol(p.cle)} onMouseLeave={() => setSurvol(null)}>
            <title>{`${p.libelle} : ${valeurLongue(p.valeur)}`}</title>
            <rect x={20 + i * pas} y={haut} width={pas} height={bas - haut} fill="transparent" />
            <rect x={x} y={bas - hgt} width={w} height={hgt} rx={4} fill={p.couleur ?? PRUNE} opacity={survol && !actif ? 0.45 : 1} />
            {etiquette && (
              <text x={x + w / 2} y={bas - hgt - 5} textAnchor="middle" fontSize="11" fill={ENCRE} fontWeight={actif ? 700 : 400}>
                {fmt(p.valeur)}
              </text>
            )}
            {annee && (
              <text x={x + w / 2} y={bas + 15} textAnchor="middle" fontSize="11" fill={ENCRE}>
                {p.libelle}
              </text>
            )}
          </g>
        );
        return p.href ? (
          <a key={p.cle} href={p.href} aria-label={`${p.libelle} : ${valeurLongue(p.valeur)}`}>
            {corps}
          </a>
        ) : (
          <g key={p.cle}>{corps}</g>
        );
      })}
    </svg>
  );
}

// Courbes par entité (une couleur par financeur), légende et nom en bout de courbe, réticule au survol
function Lignes({ courbes, svgRef }: { courbes: Courbe[]; svgRef: React.RefObject<SVGSVGElement | null> }) {
  const [xSurvol, setXSurvol] = useState<number | null>(null);
  const L = 460;
  const H = 240;
  const g = 34;
  const d = 12;
  const haut = 16;
  const bas = 205;
  // Toutes les années de la plage, une année sans projet compte zéro (pas de trou dans la courbe)
  const connus = courbes.flatMap((c) => c.points.map((p) => p.x));
  const x0 = connus.length ? Math.min(...connus) : 0;
  const x1 = connus.length ? Math.max(...connus) : 1;
  const xs = Array.from({ length: x1 - x0 + 1 }, (_, i) => x0 + i);
  const valeur = (c: Courbe, x: number) => c.points.find((p) => p.x === x)?.y ?? 0;
  const ymax = Math.max(1, ...courbes.flatMap((c) => c.points.map((p) => p.y)));
  const X = (x: number) => g + ((x - x0) / Math.max(1, x1 - x0)) * (L - g - d);
  const Y = (y: number) => bas - (y / ymax) * (bas - haut);
  const pasX = xs.length > 1 ? (L - g - d) / (xs.length - 1) : L;
  const pas = ymax <= 4 ? 1 : ymax <= 10 ? 2 : Math.ceil(ymax / 4 / 5) * 5;
  const graduations = Array.from({ length: Math.floor(ymax / pas) + 1 }, (_, i) => i * pas);
  const etiquetteX = (i: number) => xs.length <= 8 || i % Math.ceil(xs.length / 8) === 0 || i === xs.length - 1;
  return (
    <div className="lignes">
      <svg
        ref={svgRef}
        viewBox={`0 0 ${L} ${H}`}
        role="img"
        aria-label="Évolution par année"
        className="graphique-svg"
        onMouseLeave={() => setXSurvol(null)}
      >
        {graduations.map((t) => (
          <g key={t}>
            <line x1={g} x2={L - d} y1={Y(t)} y2={Y(t)} stroke={GRILLE} />
            <text x={g - 6} y={Y(t) + 4} textAnchor="end" fontSize="11" fill={ENCRE}>
              {fmt(t)}
            </text>
          </g>
        ))}
        {xs.map((x, i) =>
          etiquetteX(i) ? (
            <text key={x} x={X(x)} y={bas + 18} textAnchor="middle" fontSize="12" fill={ENCRE}>
              {x}
            </text>
          ) : null,
        )}
        {xSurvol !== null && <line x1={X(xSurvol)} x2={X(xSurvol)} y1={haut} y2={bas} stroke={ENCRE} strokeDasharray="3 3" />}
        {courbes.map((c) => {
          const pts = xs.map((x) => ({ x, y: valeur(c, x) }));
          return (
            <g key={c.nom}>
              <polyline fill="none" stroke={c.couleur} strokeWidth={2} points={pts.map((p) => `${X(p.x)},${Y(p.y)}`).join(" ")} />
              {pts.map((p) => (
                <circle key={p.x} cx={X(p.x)} cy={Y(p.y)} r={xSurvol === p.x ? 4.5 : 2.5} fill={c.couleur} stroke="#fff" strokeWidth={1.5} />
              ))}
            </g>
          );
        })}
        {xs.map((x) => (
          <rect key={x} x={X(x) - pasX / 2} y={haut} width={pasX} height={bas - haut} fill="transparent" onMouseEnter={() => setXSurvol(x)} />
        ))}
      </svg>
      {xSurvol !== null && (
        <div className="infobulle-graphique" role="status">
          <strong>{xSurvol}</strong>
          {courbes.map((c) => {
            return (
              <span key={c.nom} className="bloc-ligne">
                <i style={{ background: c.couleur }} /> {c.nom} : {fmt(valeur(c, xSurvol))}
              </span>
            );
          })}
        </div>
      )}
      <ul className="legende">
        {courbes.map((c) => (
          <li key={c.nom}>
            <i style={{ background: c.couleur }} /> {c.nom}
          </li>
        ))}
      </ul>
    </div>
  );
}

// Anneau : réservé aux entités à couleur fixe (financeurs) ; écart de 2 px entre segments, valeur au centre au survol
function Anneau({ points, svgRef, survol, setSurvol }: SousProps) {
  const L = 460;
  const H = Math.max(200, 24 + points.length * 36);
  const cx = 95;
  const cy = H / 2;
  const R = 88;
  const r = 54;
  const total = points.reduce((s, p) => s + p.valeur, 0) || 1;
  let a0 = -Math.PI / 2;
  const actif = points.find((p) => p.cle === survol);
  const arc = (a: number, b: number) => {
    const large = b - a > Math.PI ? 1 : 0;
    const P = (rr: number, t: number) => `${cx + rr * Math.cos(t)},${cy + rr * Math.sin(t)}`;
    return `M${P(R, a)} A${R},${R} 0 ${large} 1 ${P(R, b)} L${P(r, b)} A${r},${r} 0 ${large} 0 ${P(r, a)} Z`;
  };
  return (
    <svg ref={svgRef} viewBox={`0 0 ${L} ${H}`} role="img" aria-label="Diagramme en anneau" className="graphique-svg">
      {points.map((p) => {
        const a1 = a0 + (p.valeur / total) * 2 * Math.PI;
        // Un segment unique (100 %) s'arrête juste avant le tour complet : un arc fermé ne se dessine pas
        const chemin = arc(a0, Math.min(a0 + 2 * Math.PI - 0.0001, Math.max(a0 + 0.001, a1)));
        a0 = a1;
        return (
          <path
            key={p.cle}
            d={chemin}
            fill={p.couleur ?? PRUNE}
            stroke="#fff"
            strokeWidth={2}
            opacity={survol && survol !== p.cle ? 0.45 : 1}
            onMouseEnter={() => setSurvol(p.cle)}
            onMouseLeave={() => setSurvol(null)}
          >
            <title>{`${p.libelle} : ${valeurLongue(p.valeur)} (${Math.round((100 * p.valeur) / total)} %)`}</title>
          </path>
        );
      })}
      <text x={cx} y={cy - 2} textAnchor="middle" fontSize="20" fontWeight={700} fill={ENCRE}>
        {fmt(actif ? actif.valeur : total)}
      </text>
      <text x={cx} y={cy + 16} textAnchor="middle" fontSize="11" fill={ENCRE}>
        {actif ? couper(actif.libelle, 18) : total > 1 ? "projets" : "projet"}
      </text>
      {points.map((p, i) => (
        <g key={p.cle} transform={`translate(205, ${cy - (points.length * 36) / 2 + 6 + i * 36})`}>
          <rect y={1} width={12} height={12} rx={3} fill={p.couleur ?? PRUNE} />
          <text x={20} y={12} fontSize="13" fill={ENCRE}>
            {couper(p.libelle, 32)}
          </text>
          <text x={20} y={28} fontSize="12" fill={ENCRE} fontWeight={700}>
            {fmt(p.valeur)} projet{p.valeur > 1 ? "s" : ""} · {Math.round((100 * p.valeur) / total)} %
          </text>
        </g>
      ))}
    </svg>
  );
}
