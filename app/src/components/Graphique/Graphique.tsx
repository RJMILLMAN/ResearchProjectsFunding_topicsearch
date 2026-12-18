"use client";

// Graphique au choix (barres, colonnes, évolution, anneau, bulles), sur le modèle des diapositives institutionnelles
// (handicap_GEUPSaclay, décembre 2026) : titre descriptif, sous-titre portant le message, note de source.
// SVG sans dépendance, dessiné à la largeur réelle du conteneur (le texte garde sa taille) ; libellés renvoyés à la
// ligne, jamais tronqués ; années espacées sans chevauchement. Filtres propres au graphique (groupe, nombre de lignes,
// séries affichées), survol avec infobulle, tableau des données, export PNG et CSV.
// Couleurs : une teinte (prune de la charte) pour une série ; une couleur fixe par financeur pour plusieurs entités.
import {
  Anchor,
  Button,
  Collapse,
  Group,
  Paper,
  ScrollArea,
  SegmentedControl,
  Select,
  Switch,
  Table,
  Text,
  UnstyledButton,
} from "@mantine/core";
import { useDisclosure } from "@mantine/hooks";
import { IconChevronDown, IconChevronRight, IconDownload, IconRestore } from "@tabler/icons-react";
import Link from "next/link";
import { useEffect, useId, useMemo, useRef, useState } from "react";
import { CHARTE } from "@/charte";
import classes from "./Graphique.module.css";
import { SEUIL_EUROS } from "@/lib/montants";

export type Point = {
  cle: string;
  libelle: string;
  valeur: number;
  href?: string | null;
  couleur?: string;
  groupe?: string | null; // dimension filtrable (financeur, échelle) ; les points de même clé sont additionnés sur « Tous »
  niveau?: number; // retrait du libellé dans une liste hiérarchique (détail des périmètres)
};
export type Courbe = { nom: string; couleur: string; points: { x: number; y: number }[] };
export type Cellule = { ligne: string; libelle: string; x: number; valeur: number; groupe?: string | null; href?: string | null };
export type TypeGraphique = "barres" | "courbe" | "anneau" | "bulles";

export const PRUNE = CHARTE.couleurs.primaire;
const ENCRE = CHARTE.couleurs.texte;
const GRIS = CHARTE.couleurs.texteSecondaire;
const GRILLE = CHARTE.couleurs.grille;
const POLICE = `"${CHARTE.police}", system-ui, sans-serif`;
const TOUS = "*"; // valeur du choix « Tous » du filtre local
const NOMS: Record<TypeGraphique, string> = { barres: "Barres", courbe: "Évolution", anneau: "Anneau", bulles: "Bulles" };
const fmt = (n: number) => new Intl.NumberFormat("fr-FR").format(n);

type Props = {
  titre: string; // ce que montre le graphique
  sousTitre?: string; // le message à retenir
  source: string;
  types: TypeGraphique[];
  points: Point[];
  courbes?: Courbe[];
  cellules?: Cellule[]; // bulles : lignes × années
  temporel?: boolean; // colonnes dans l'ordre chronologique
  ordreFixe?: boolean; // barres dans l'ordre donné (vue de base des périmètres), sans tri par valeur
  // Interrupteur en bas à droite : remplace les points par une liste détaillée et hiérarchique, dans l'ordre donné
  detail?: { libelle: string; points: Point[] };
  max?: number; // lignes affichées par défaut
  euros?: boolean;
  filtreGroupe?: { libelle: string; defaut?: string; tous?: boolean };
  // Lien ajouté à la fin de la ligne de source (page de méthode, par exemple)
  renvoi?: { libelle: string; href: string };
  notes?: Record<string, string>; // note propre à un groupe (ex. projets « Non classé » de l'ANR)
  fichier?: string; // nom des fichiers exportés
};

// Largeur réelle du conteneur, pour dessiner en pixels
function useLargeur(): [React.RefObject<HTMLDivElement | null>, number] {
  const ref = useRef<HTMLDivElement>(null);
  const [l, setL] = useState(460);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const ro = new ResizeObserver(([e]) => setL(Math.max(280, Math.round(e.contentRect.width))));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);
  return [ref, l];
}

// Coupe un libellé en lignes d'au plus n caractères (approximation de la largeur d'Open Sans)
export function lignesDe(t: string, n: number, maxLignes = 4): string[] {
  const mots = t.split(/\s+/);
  const out: string[] = [];
  let cur = "";
  for (const m of mots) {
    if (!cur) cur = m;
    else if ((cur + " " + m).length <= n) cur += " " + m;
    else {
      out.push(cur);
      cur = m;
    }
  }
  if (cur) out.push(cur);
  if (out.length > maxLignes) {
    const reste = out.slice(maxLignes - 1).join(" ");
    return [...out.slice(0, maxLignes - 1), reste.length > n ? `${reste.slice(0, n - 1)}…` : reste];
  }
  return out;
}

// Années à étiqueter : un pas régulier, la dernière toujours, sans chevauchement avec la précédente
export function etiquettesX(n: number, largeur: number, place = 38): Set<number> {
  const pas = Math.max(1, Math.ceil((n * place) / Math.max(1, largeur)));
  const s = new Set<number>();
  for (let i = 0; i < n; i += pas) s.add(i);
  if (n > 0 && !s.has(n - 1)) {
    const precedente = Math.max(...[...s]);
    if (n - 1 - precedente < pas) s.delete(precedente);
    s.add(n - 1);
  }
  return s;
}

function csv(lignes: (string | number | null)[][]): string {
  const echap = (v: string | number | null) => {
    const s = v === null ? "" : String(v);
    return /[";\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
  };
  return "﻿" + lignes.map((l) => l.map(echap).join(";")).join("\r\n");
}

function telecharger(nom: string, url: string) {
  const a = document.createElement("a");
  a.download = nom;
  a.href = url;
  a.click();
}

const nomFichier = (t: string) =>
  t.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 60);

export default function Graphique(props: Props) {
  const { titre, sousTitre, source, types, points: pointsBase, courbes, cellules, temporel, ordreFixe: ordreBase = false, detail, max = 12, euros = false, filtreGroupe, notes, renvoi } = props;
  const [type, setType] = useState<TypeGraphique>(types[0]);
  const [detaille, setDetaille] = useState(false);
  const points = detail && detaille ? detail.points : pointsBase;
  const ordreFixe = ordreBase || (!!detail && detaille);
  const [survol, setSurvol] = useState<string | null>(null);
  const groupes = useMemo(
    () => [...new Set([...points, ...(cellules ?? [])].map((p) => p.groupe).filter((g): g is string => !!g))],
    [points, cellules],
  );
  const [groupe, setGroupe] = useState<string>(filtreGroupe?.defaut && groupes.includes(filtreGroupe.defaut) ? filtreGroupe.defaut : "");
  const [nb, setNb] = useState<number>(max);
  const [masquees, setMasquees] = useState<string[]>([]);
  const svgRef = useRef<SVGSVGElement>(null);
  const [boite, largeur] = useLargeur();
  const id = useId();

  // Points du groupe choisi, additionnés par clé sur « Tous », triés (sauf chronologie)
  const filtres = useMemo(() => {
    const garde = points.filter((p) => !groupe || p.groupe === groupe);
    const parCle = new Map<string, Point>();
    for (const p of garde) {
      const d = parCle.get(p.cle);
      parCle.set(p.cle, d ? { ...d, valeur: d.valeur + p.valeur } : { ...p });
    }
    const out = [...parCle.values()];
    return temporel || ordreFixe ? out : out.sort((a, b) => b.valeur - a.valeur || a.libelle.localeCompare(b.libelle, "fr"));
  }, [points, groupe, temporel, ordreFixe]);
  const visibles = temporel || type === "anneau" || (detail && detaille) ? filtres : filtres.slice(0, nb);
  const cellulesVisibles = useMemo(() => {
    const garde = (cellules ?? []).filter((c) => !groupe || c.groupe === groupe);
    const tot = new Map<string, number>();
    const parCase = new Map<string, Cellule>();
    for (const c of garde) {
      tot.set(c.ligne, (tot.get(c.ligne) ?? 0) + c.valeur);
      const k = `${c.ligne}|${c.x}`;
      const d = parCase.get(k);
      parCase.set(k, d ? { ...d, valeur: d.valeur + c.valeur } : { ...c });
    }
    const lignes = [...tot.entries()].sort((a, b) => b[1] - a[1]).slice(0, nb).map(([l]) => l);
    return { lignes, cases: [...parCase.values()].filter((c) => lignes.includes(c.ligne)) };
  }, [cellules, groupe, nb]);
  const courbesVisibles = (courbes ?? []).filter((c) => !masquees.includes(c.nom));
  const note = notes ? (notes[groupe] ?? null) : null;
  const fichier = props.fichier ?? nomFichier(titre);

  function exporterCsv() {
    if (type === "courbe" && courbes) {
      const xs = [...new Set(courbes.flatMap((c) => c.points.map((p) => p.x)))].sort((a, b) => a - b);
      const lignes: (string | number)[][] = [["Année", ...courbes.map((c) => c.nom)]];
      for (const x of xs) lignes.push([x, ...courbes.map((c) => c.points.find((p) => p.x === x)?.y ?? 0)]);
      return telecharger(`${fichier}.csv`, URL.createObjectURL(new Blob([csv(lignes)], { type: "text/csv" })));
    }
    if (type === "bulles" && cellules) {
      const lignes: (string | number)[][] = [["Libellé", "Année", "Projets"]];
      for (const c of [...cellulesVisibles.cases].sort((a, b) => a.libelle.localeCompare(b.libelle, "fr") || a.x - b.x))
        lignes.push([c.libelle, c.x, c.valeur]);
      return telecharger(`${fichier}.csv`, URL.createObjectURL(new Blob([csv(lignes)], { type: "text/csv" })));
    }
    const lignes: (string | number)[][] = [["Libellé", euros ? "Aide (euros)" : "Projets"]];
    for (const p of filtres) lignes.push([p.libelle, p.valeur]);
    telecharger(`${fichier}.csv`, URL.createObjectURL(new Blob([csv(lignes)], { type: "text/csv" })));
  }

  function exporterPng() {
    const svg = svgRef.current;
    if (!svg) return;
    const clone = svg.cloneNode(true) as SVGSVGElement;
    clone.setAttribute("xmlns", "http://www.w3.org/2000/svg");
    clone.setAttribute("font-family", POLICE); // la feuille de style ne suit pas le SVG sérialisé
    const { width, height } = svg.viewBox.baseVal;
    const ctxMesure = document.createElement("canvas").getContext("2d");
    const replier = (t: string, police: string) => {
      if (!ctxMesure) return [t];
      ctxMesure.font = police;
      const out: string[] = [];
      let l = "";
      for (const m of t.split(" ")) {
        const e = l ? `${l} ${m}` : m;
        if (ctxMesure.measureText(e).width > width - 16 && l) {
          out.push(l);
          l = m;
        } else l = e;
      }
      if (l) out.push(l);
      return out;
    };
    const pT = `700 16px ${POLICE}`;
    const pS = `600 13px ${POLICE}`;
    const pN = `11px ${POLICE}`;
    const lT = replier(titre + (groupe ? ` (${groupe})` : ""), pT);
    const lS = sousTitre ? replier(sousTitre, pS) : [];
    const lN = replier(renvoi ? `${source} · ${renvoi.libelle}` : source, pN);
    const legende = type === "courbe" ? courbesVisibles : [];
    const entete = 12 + lT.length * 20 + lS.length * 17 + 8;
    const hLeg = legende.length ? 20 * legende.length + 6 : 0;
    const pied = hLeg + 15 * lN.length + 12;
    const img = new Image();
    img.onload = () => {
      const e = 2;
      const c = document.createElement("canvas");
      c.width = width * e;
      c.height = (height + entete + pied) * e;
      const ctx = c.getContext("2d");
      if (!ctx) return;
      ctx.scale(e, e);
      ctx.fillStyle = "#fff";
      ctx.fillRect(0, 0, width, height + entete + pied);
      let y = 8;
      ctx.fillStyle = ENCRE;
      ctx.font = pT;
      for (const l of lT) ctx.fillText(l, 8, (y += 18));
      y += 2;
      ctx.fillStyle = PRUNE;
      ctx.font = pS;
      for (const l of lS) ctx.fillText(l, 8, (y += 17));
      ctx.drawImage(img, 0, entete, width, height);
      legende.forEach((l, i) => {
        const yy = height + entete + 6 + i * 20;
        ctx.fillStyle = l.couleur;
        ctx.fillRect(8, yy, 11, 11);
        ctx.fillStyle = ENCRE;
        ctx.font = `12px ${POLICE}`;
        ctx.fillText(l.nom, 26, yy + 10);
      });
      ctx.fillStyle = GRIS;
      ctx.font = pN;
      lN.forEach((l, i) => ctx.fillText(l, 8, height + entete + hLeg + 15 + i * 15));
      telecharger(`${fichier}.png`, c.toDataURL("image/png"));
    };
    img.src = "data:image/svg+xml;charset=utf-8," + encodeURIComponent(new XMLSerializer().serializeToString(clone));
  }

  // Réglages propres au graphique, remis à leur valeur de départ par « Réinitialiser »
  const groupeDefaut = filtreGroupe?.defaut && groupes.includes(filtreGroupe.defaut) ? filtreGroupe.defaut : "";
  const modifie = type !== types[0] || groupe !== groupeDefaut || nb !== max || masquees.length > 0 || detaille;
  function reinitialiser() {
    setType(types[0]);
    setGroupe(groupeDefaut);
    setNb(max);
    setMasquees([]);
    setDetaille(false);
  }

  const lignesBarres = type === "bulles" ? (cellules ? new Set(cellules.map((c) => c.ligne)).size : 0) : filtres.length;
  const choixNb = !temporel && type !== "anneau" && type !== "courbe" && lignesBarres > 10 && !(detail && detaille);

  return (
    <Paper component="figure" withBorder p="md" m={0} className={classes.graphique} aria-labelledby={`${id}-t`}>
      <Text component="figcaption" id={`${id}-t`} fw={700} size="md">
        {titre}
      </Text>
      {sousTitre && (
        <Text c="charte" fw={600} size="sm" mt={2}>
          {sousTitre}
        </Text>
      )}
      <Group gap="xs" mt="xs" mb="sm" role="toolbar" aria-label={`Réglages du graphique « ${titre} »`}>
        {types.length > 1 && (
          <SegmentedControl
            size="xs"
            aria-label="Type de graphique"
            value={type}
            onChange={(v) => setType(v as TypeGraphique)}
            data={types.map((t) => ({ value: t, label: NOMS[t] }))}
            color="charte"
          />
        )}
        {filtreGroupe && groupes.length > 1 && type !== "courbe" && (
          <Select
            size="xs"
            aria-label={filtreGroupe.libelle}
            leftSection={<Text size="xs" px={4}>{filtreGroupe.libelle}</Text>}
            leftSectionWidth={filtreGroupe.libelle.length * 6.5 + 14}
            value={groupe || TOUS}
            onChange={(v) => setGroupe(!v || v === TOUS ? "" : v)}
            allowDeselect={false}
            data={[...(filtreGroupe.tous !== false ? [{ value: TOUS, label: "Tous" }] : []), ...groupes.map((g) => ({ value: g, label: g }))]}
            w={filtreGroupe.libelle.length * 6.5 + 150}
            comboboxProps={{ width: 280, position: "bottom-start" }}
          />
        )}
        {choixNb && (
          <Select
            size="xs"
            aria-label="Nombre de lignes affichées"
            value={nb >= lignesBarres ? "9999" : String(nb)}
            onChange={(v) => v && setNb(Number(v))}
            allowDeselect={false}
            data={[
              ...[...new Set([10, 15, 25, 50, max])].sort((x, y) => x - y).filter((v) => v < lignesBarres).map((v) => ({ value: String(v), label: `${v} premiers` })),
              { value: "9999", label: `tout (${lignesBarres})` },
            ]}
            w={130}
          />
        )}
        <Group gap={6} ml="auto">
          {modifie && (
            <Button size="xs" variant="default" leftSection={<IconRestore size={14} />} onClick={reinitialiser}>
              Réinitialiser
            </Button>
          )}
          <Button size="xs" variant="default" leftSection={<IconDownload size={14} />} onClick={exporterPng} title="Télécharger le graphique (PNG)">
            PNG
          </Button>
          <Button size="xs" variant="default" leftSection={<IconDownload size={14} />} onClick={exporterCsv} title="Télécharger les données (CSV)">
            CSV
          </Button>
        </Group>
      </Group>

      <div ref={boite} className={classes.zone}>
        {points.length === 0 && !(courbes?.length || cellules?.length) ? (
          <Text size="sm">Aucun projet pour ces filtres.</Text>
        ) : type === "anneau" ? (
          <Anneau points={visibles} svgRef={svgRef} survol={survol} setSurvol={setSurvol} euros={euros} largeur={largeur} />
        ) : type === "courbe" && courbes ? (
          <Lignes courbes={courbesVisibles} toutes={courbes} masquees={masquees} setMasquees={setMasquees} svgRef={svgRef} largeur={largeur} />
        ) : type === "bulles" && cellules ? (
          <Bulles {...cellulesVisibles} svgRef={svgRef} largeur={largeur} />
        ) : temporel ? (
          <Colonnes points={visibles} svgRef={svgRef} survol={survol} setSurvol={setSurvol} euros={euros} largeur={largeur} />
        ) : (
          <Barres points={visibles} svgRef={svgRef} survol={survol} setSurvol={setSurvol} euros={euros} largeur={largeur} />
        )}
      </div>

      {detail && (
        <Group justify="flex-end" mt="xs">
          <Switch size="xs" label={detail.libelle} checked={detaille} onChange={(e) => setDetaille(e.currentTarget.checked)} />
        </Group>
      )}
      {note && (
        <Text size="xs" fs="italic" mt={6}>
          {note}
        </Text>
      )}
      <Text size="xs" mt="xs">
        {source}
        {renvoi && (
          <>
            {" · "}
            <Anchor component={Link} href={renvoi.href} size="xs">
              {renvoi.libelle}
            </Anchor>
          </>
        )}
      </Text>
      <Donnees points={type === "anneau" || temporel ? filtres : visibles} euros={euros} />
    </Paper>
  );
}

// Tableau des données du graphique, replié par défaut
function Donnees({ points, euros }: { points: Point[]; euros: boolean }) {
  const [ouvert, { toggle }] = useDisclosure(false);
  return (
    <>
      <UnstyledButton onClick={toggle} aria-expanded={ouvert} mt={6}>
        <Group gap={4} c="charte" fz="xs">
          {ouvert ? <IconChevronDown size={14} /> : <IconChevronRight size={14} />}
          Voir les données
        </Group>
      </UnstyledButton>
      <Collapse expanded={ouvert}>
        <ScrollArea.Autosize mah={288} mt="xs" type="auto">
          <Table striped={false} withTableBorder fz="sm" stickyHeader>
            <Table.Thead>
              <Table.Tr>
                <Table.Th>Libellé</Table.Th>
                <Table.Th ta="right">{euros ? "Aide" : "Projets"}</Table.Th>
              </Table.Tr>
            </Table.Thead>
            <Table.Tbody>
              {points.map((p) => (
                <Table.Tr key={p.cle || p.libelle}>
                  <Table.Td>
                    {p.href ? (
                      <Anchor component={Link} href={p.href} size="sm">
                        {p.libelle}
                      </Anchor>
                    ) : (
                      p.libelle
                    )}
                  </Table.Td>
                  <Table.Td ta="right" className={classes.nombre}>
                    {valeurCourte(p.valeur, euros)}
                  </Table.Td>
                </Table.Tr>
              ))}
            </Table.Tbody>
          </Table>
        </ScrollArea.Autosize>
      </Collapse>
    </>
  );
}

type SousProps = {
  points: Point[];
  svgRef: React.RefObject<SVGSVGElement | null>;
  survol: string | null;
  setSurvol: (c: string | null) => void;
  euros?: boolean;
  largeur: number;
};

// Part en pour cent : une décimale sous 10 %, « < 0,1 % » pour une part non nulle plus petite
export function part(v: number, total: number): string {
  const x = (100 * v) / (total || 1);
  if (x > 0 && x < 0.1) return "< 0,1 %";
  return `${new Intl.NumberFormat("fr-FR", { maximumFractionDigits: x < 10 ? 1 : 0 }).format(x)} %`;
}

// Montants : en M€ à partir de 0,5 M€, en euros en dessous (seuil commun, lib/montants.ts)
const valeurCourte = (v: number, euros?: boolean) =>
  euros ? (Math.abs(v) >= SEUIL_EUROS ? `${fmt1(v / 1e6)} M€` : `${fmt(Math.round(v))} €`) : fmt(v);
const fmt1 = (n: number) => new Intl.NumberFormat("fr-FR", { minimumFractionDigits: 1, maximumFractionDigits: 1 }).format(n);
const valeurLongue = (v: number, euros?: boolean) => (euros ? `${fmt(v)} €` : `${fmt(v)} projet${v > 1 ? "s" : ""}`);

// Barres horizontales triées, valeur en bout de barre ; libellé replié sur trois lignes au plus ; un clic filtre
const RETRAIT = 14; // retrait d'un niveau, en pixels

function Barres({ points, svgRef, survol, setSurvol, euros, largeur }: SousProps) {
  const L = largeur;
  const gauche = Math.round(Math.min(300, Math.max(130, L * 0.5)));
  const hierarchie = points.some((p) => (p.niveau ?? 0) > 0);
  const car = Math.floor((gauche - 12) / 6.4); // caractères par ligne à 12 px
  const lignes = points.map((p) => lignesDe(p.libelle, hierarchie ? car - Math.ceil(((p.niveau ?? 0) * RETRAIT) / 6.4) : car));
  const hauteurs = lignes.map((l) => Math.max(26, l.length * 14 + 10));
  const ys = hauteurs.reduce<number[]>((acc, h, i) => [...acc, i ? acc[i - 1] + hauteurs[i - 1] : 4], []);
  const H = (ys.at(-1) ?? 0) + (hauteurs.at(-1) ?? 0) + 4;
  const max = Math.max(1, ...points.map((p) => p.valeur));
  const largeurBarre = L - gauche - (euros ? 100 : 52);
  return (
    <svg ref={svgRef} width={L} height={H} viewBox={`0 0 ${L} ${H}`} role="img" aria-label="Diagramme en barres" className={classes.svg}>
      {points.map((p, i) => {
        const y = ys[i];
        const h = hauteurs[i];
        const w = Math.max(2, (p.valeur / max) * largeurBarre);
        const actif = survol === p.cle;
        const t0 = y + h / 2 - ((lignes[i].length - 1) * 14) / 2 + 4;
        const corps = (
          <g onMouseEnter={() => setSurvol(p.cle)} onMouseLeave={() => setSurvol(null)} onFocus={() => setSurvol(p.cle)} onBlur={() => setSurvol(null)}>
            <title>{`${p.libelle} : ${valeurLongue(p.valeur, euros)}`}</title>
            <rect x={0} y={y} width={L} height={h} fill="transparent" />
            {/* Liste hiérarchique : libellés alignés à gauche, en retrait selon le niveau ; sinon alignés sur les barres */}
            <text textAnchor={hierarchie ? "start" : "end"} fontSize="12" fill={ENCRE} fontWeight={hierarchie && !p.niveau ? 700 : 400}>
              {lignes[i].map((l, k) => (
                <tspan key={k} x={hierarchie ? 4 + (p.niveau ?? 0) * RETRAIT : gauche - 10} y={t0 + k * 14}>
                  {l}
                </tspan>
              ))}
            </text>
            <rect x={gauche} y={y + h / 2 - 7} width={w} height={14} rx={4} fill={p.couleur ?? PRUNE} opacity={(survol && !actif ? 0.45 : 1) * (p.niveau ? 0.7 : 1)} />
            <text x={gauche + w + 6} y={y + h / 2 + 4} fontSize="12" fill={ENCRE} fontWeight={actif ? 700 : 600}>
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

// Colonnes chronologiques (années) ; valeur au survol, au maximum et à la dernière année
function Colonnes({ points, svgRef, survol, setSurvol, euros, largeur }: SousProps) {
  const L = largeur;
  const H = 240;
  const bas = 208;
  const haut = 22;
  const g = 12;
  const n = points.length;
  const pas = (L - 2 * g) / Math.max(1, n);
  const max = Math.max(1, ...points.map((p) => p.valeur));
  const imax = points.findIndex((p) => p.valeur === max);
  const annees = etiquettesX(n, L - 2 * g);
  return (
    <svg ref={svgRef} width={L} height={H} viewBox={`0 0 ${L} ${H}`} role="img" aria-label="Diagramme en colonnes" className={classes.svg}>
      <line x1={g} x2={L - g} y1={bas} y2={bas} stroke={GRILLE} />
      {points.map((p, i) => {
        const w = Math.max(4, Math.min(pas - 2, 40));
        const x = g + i * pas + (pas - w) / 2;
        const hgt = Math.max(2, ((bas - haut) * p.valeur) / max);
        const actif = survol === p.cle;
        const etiquette = actif || i === imax || i === n - 1;
        const corps = (
          <g onMouseEnter={() => setSurvol(p.cle)} onMouseLeave={() => setSurvol(null)}>
            <title>{`${p.libelle} : ${valeurLongue(p.valeur, euros)}`}</title>
            <rect x={g + i * pas} y={haut} width={pas} height={bas - haut} fill="transparent" />
            <rect x={x} y={bas - hgt} width={w} height={hgt} rx={4} fill={p.couleur ?? PRUNE} opacity={survol && !actif ? 0.45 : 1} />
            {etiquette && (
              <text x={x + w / 2} y={bas - hgt - 6} textAnchor="middle" fontSize="11" fill={ENCRE} fontWeight={actif ? 700 : 600}>
                {valeurCourte(p.valeur, euros)}
              </text>
            )}
            {annees.has(i) && (
              <text x={x + w / 2} y={bas + 17} textAnchor="middle" fontSize="12" fill={ENCRE}>
                {p.libelle}
              </text>
            )}
          </g>
        );
        return p.href ? (
          <a key={p.cle} href={p.href} aria-label={`${p.libelle} : ${valeurLongue(p.valeur, euros)}`}>
            {corps}
          </a>
        ) : (
          <g key={p.cle}>{corps}</g>
        );
      })}
    </svg>
  );
}

// Courbes par entité (une couleur par financeur) ; légende cliquable pour masquer une série ; réticule au survol
function Lignes(props: {
  courbes: Courbe[];
  toutes: Courbe[];
  masquees: string[];
  setMasquees: (m: string[]) => void;
  svgRef: React.RefObject<SVGSVGElement | null>;
  largeur: number;
}) {
  const { courbes, toutes, masquees, setMasquees, svgRef, largeur } = props;
  const [xSurvol, setXSurvol] = useState<number | null>(null);
  const L = largeur;
  const H = 250;
  const g = 44;
  const d = 16;
  const haut = 16;
  const bas = 214;
  const connus = toutes.flatMap((c) => c.points.map((p) => p.x));
  const x0 = connus.length ? Math.min(...connus) : 0;
  const x1 = connus.length ? Math.max(...connus) : 1;
  const xs = Array.from({ length: x1 - x0 + 1 }, (_, i) => x0 + i);
  const valeur = (c: Courbe, x: number) => c.points.find((p) => p.x === x)?.y ?? 0;
  const ymax = Math.max(1, ...courbes.flatMap((c) => c.points.map((p) => p.y)));
  const X = (x: number) => g + ((x - x0) / Math.max(1, x1 - x0)) * (L - g - d);
  const Y = (y: number) => bas - (y / ymax) * (bas - haut);
  const pasX = xs.length > 1 ? (L - g - d) / (xs.length - 1) : L;
  const brut = ymax / 4;
  const ordre = 10 ** Math.floor(Math.log10(Math.max(1, brut)));
  const pas = Math.max(1, [1, 2, 2.5, 5, 10].map((m) => m * ordre).find((v) => v >= brut) ?? ordre * 10);
  const graduations = Array.from({ length: Math.floor(ymax / pas) + 1 }, (_, i) => i * pas);
  const annees = etiquettesX(xs.length, L - g - d);
  return (
    <div className={classes.lignes}>
      <svg ref={svgRef} width={L} height={H} viewBox={`0 0 ${L} ${H}`} role="img" aria-label="Évolution par année" className={classes.svg} onMouseLeave={() => setXSurvol(null)}>
        {graduations.map((t) => (
          <g key={t}>
            <line x1={g} x2={L - d} y1={Y(t)} y2={Y(t)} stroke={GRILLE} />
            <text x={g - 8} y={Y(t) + 4} textAnchor="end" fontSize="11" fill={GRIS}>
              {fmt(t)}
            </text>
          </g>
        ))}
        {xs.map((x, i) =>
          annees.has(i) ? (
            <text key={x} x={X(x)} y={bas + 20} textAnchor="middle" fontSize="12" fill={ENCRE}>
              {x}
            </text>
          ) : null,
        )}
        {xSurvol !== null && <line x1={X(xSurvol)} x2={X(xSurvol)} y1={haut} y2={bas} stroke={ENCRE} strokeDasharray="3 3" />}
        {courbes.map((c) => {
          const pts = xs.map((x) => ({ x, y: valeur(c, x) }));
          return (
            <g key={c.nom}>
              <polyline fill="none" stroke={c.couleur} strokeWidth={2} strokeLinejoin="round" points={pts.map((p) => `${X(p.x)},${Y(p.y)}`).join(" ")} />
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
        <div className={classes.infobulle} role="status">
          <strong>{xSurvol}</strong>
          {courbes.map((c) => (
            <span key={c.nom} className={classes.blocLigne}>
              <i className={classes.pastille} style={{ "--pastille": c.couleur } as React.CSSProperties} /> {c.nom} : {fmt(valeur(c, xSurvol))}
            </span>
          ))}
        </div>
      )}
      <ul className={classes.legende} aria-label="Séries affichées (cliquer pour masquer ou afficher)">
        {toutes.map((c) => {
          const cachee = masquees.includes(c.nom);
          return (
            <li key={c.nom}>
              <button
                type="button"
                aria-pressed={!cachee}
                className={classes.serie}
                data-cachee={cachee || undefined}
                onClick={() => setMasquees(cachee ? masquees.filter((m) => m !== c.nom) : [...masquees, c.nom])}
              >
                <i className={classes.pastille} style={{ "--pastille": c.couleur } as React.CSSProperties} /> {c.nom}
              </button>
            </li>
          );
        })}
      </ul>
    </div>
  );
}

// Bulles : répartition lignes (dispositifs) × années ; surface proportionnelle au nombre de projets, une teinte
function Bulles({ lignes, cases, svgRef, largeur }: { lignes: string[]; cases: Cellule[]; svgRef: React.RefObject<SVGSVGElement | null>; largeur: number }) {
  const L = largeur;
  const libelles = new Map(cases.map((c) => [c.ligne, c.libelle]));
  const hrefs = new Map(cases.filter((c) => c.href).map((c) => [c.ligne, c.href as string]));
  const gauche = Math.round(Math.min(240, Math.max(120, L * 0.36)));
  const car = Math.floor((gauche - 12) / 6.4);
  const etiquettes = lignes.map((l) => lignesDe(libelles.get(l) ?? l, car, 2));
  const xs = cases.length ? cases.map((c) => c.x) : [0];
  const x0 = Math.min(...xs);
  const x1 = Math.max(...xs);
  const annees = Array.from({ length: x1 - x0 + 1 }, (_, i) => x0 + i);
  const colonne = (L - gauche - 10) / Math.max(1, annees.length);
  const hLigne = Math.max(30, Math.min(44, colonne * 1.4));
  const H = 10 + lignes.length * hLigne + 26;
  const rmax = Math.max(4, Math.min(colonne, hLigne) / 2 - 1);
  const vmax = Math.max(1, ...cases.map((c) => c.valeur));
  const marques = etiquettesX(annees.length, L - gauche - 10);
  return (
    <svg ref={svgRef} width={L} height={H} viewBox={`0 0 ${L} ${H}`} role="img" aria-label="Répartition par année, en bulles" className={classes.svg}>
      {lignes.map((l, i) => {
        const y = 10 + i * hLigne + hLigne / 2;
        const t = (
          <text textAnchor="end" fontSize="12" fill={ENCRE}>
            {etiquettes[i].map((s, k) => (
              <tspan key={k} x={gauche - 10} y={y + 4 - ((etiquettes[i].length - 1) * 14) / 2 + k * 14}>
                {s}
              </tspan>
            ))}
          </text>
        );
        return (
          <g key={l}>
            <line x1={gauche} x2={L - 10} y1={y} y2={y} stroke={GRILLE} />
            {hrefs.get(l) ? <a href={hrefs.get(l)}>{t}</a> : t}
          </g>
        );
      })}
      {annees.map((a, i) =>
        marques.has(i) ? (
          <text key={a} x={gauche + (i + 0.5) * colonne} y={H - 8} textAnchor="middle" fontSize="12" fill={ENCRE}>
            {a}
          </text>
        ) : null,
      )}
      {cases.map((c) => {
        const i = lignes.indexOf(c.ligne);
        const r = Math.max(2, rmax * Math.sqrt(c.valeur / vmax));
        const cx = gauche + (c.x - x0 + 0.5) * colonne;
        const cy = 10 + i * hLigne + hLigne / 2;
        return (
          <g key={`${c.ligne}|${c.x}`}>
            <circle cx={cx} cy={cy} r={r} fill={PRUNE} fillOpacity={0.85} stroke="#fff" strokeWidth={1.5}>
              <title>{`${c.libelle}, ${c.x} : ${valeurLongue(c.valeur)}`}</title>
            </circle>
            {r >= 11 && (
              <text x={cx} y={cy + 4} textAnchor="middle" fontSize="10" fill="#fff" pointerEvents="none">
                {fmt(c.valeur)}
              </text>
            )}
          </g>
        );
      })}
    </svg>
  );
}

// Anneau : réservé aux entités à couleur fixe (financeurs) ; 2 px entre segments ; légende repliée, jamais tronquée
function Anneau({ points, svgRef, survol, setSurvol, euros, largeur }: SousProps) {
  const L = largeur;
  const R = Math.min(88, Math.max(60, L * 0.18));
  const r = R * 0.62;
  const cx = R + 8;
  const xLeg = cx + R + 24;
  const car = Math.max(14, Math.floor((L - xLeg - 24) / 7));
  const legendes = points.map((p) => lignesDe(p.libelle, car, 2));
  const hItem = legendes.map((l) => l.length * 16 + 20);
  const hLeg = hItem.reduce((s, h) => s + h, 0);
  const H = Math.max(2 * R + 16, hLeg + 8);
  const cy = H / 2;
  const total = points.reduce((s, p) => s + p.valeur, 0) || 1;
  let a0 = -Math.PI / 2;
  const actif = points.find((p) => p.cle === survol);
  const arc = (a: number, b: number) => {
    const large = b - a > Math.PI ? 1 : 0;
    const P = (rr: number, t: number) => `${cx + rr * Math.cos(t)},${cy + rr * Math.sin(t)}`;
    return `M${P(R, a)} A${R},${R} 0 ${large} 1 ${P(R, b)} L${P(r, b)} A${r},${r} 0 ${large} 0 ${P(r, a)} Z`;
  };
  let yLeg = cy - hLeg / 2;
  return (
    <svg ref={svgRef} width={L} height={H} viewBox={`0 0 ${L} ${H}`} role="img" aria-label="Diagramme en anneau" className={classes.svg}>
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
            <title>{`${p.libelle} : ${valeurLongue(p.valeur, euros)} (${part(p.valeur, total)})`}</title>
          </path>
        );
      })}
      <text x={cx} y={cy - 2} textAnchor="middle" fontSize="20" fontWeight={700} fill={ENCRE}>
        {euros ? valeurCourte(actif ? actif.valeur : total, true) : fmt(actif ? actif.valeur : total)}
      </text>
      <text x={cx} y={cy + 16} textAnchor="middle" fontSize="11" fill={ENCRE}>
        {actif ? part(actif.valeur, total) : euros ? "d'aide reçue" : total > 1 ? "projets" : "projet"}
      </text>
      {points.map((p, i) => {
        const y = yLeg;
        yLeg += hItem[i];
        return (
          <g key={p.cle} transform={`translate(${xLeg}, ${y})`}>
            <rect y={4} width={12} height={12} rx={3} fill={p.couleur ?? PRUNE} />
            <text fontSize="13" fill={ENCRE}>
              {legendes[i].map((l, k) => (
                <tspan key={k} x={20} y={15 + k * 16}>
                  {l}
                </tspan>
              ))}
            </text>
            <text x={20} y={15 + legendes[i].length * 16} fontSize="12" fill={ENCRE} fontWeight={700}>
              {euros ? valeurCourte(p.valeur, true) : `${fmt(p.valeur)} projet${p.valeur > 1 ? "s" : ""}`} · {part(p.valeur, total)}
            </text>
          </g>
        );
      })}
    </svg>
  );
}
