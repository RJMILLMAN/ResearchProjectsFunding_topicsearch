// Export PowerPoint de la sélection, sur le modèle du rapport institutionnel handicap_GEUPSaclay (décembre 2026) et du
// gabarit app/templates/modele_paris-saclay.pptx (D-08) : couverture prune avec logo blanc, diapositives à titre-message
// et sous-titre prune, graphiques natifs (modifiables dans PowerPoint), note de source, petit logo prune en bas à droite.
import JSZip from "jszip";
import PptxGenJS from "pptxgenjs";
import { CHARTE, hex } from "@/charte";
import { COULEUR_FINANCEUR, nomCourt } from "./couleurs";
import { LOGO_BLANC, LOGO_PRUNE, RATIO_BLANC, RATIO_PRUNE } from "./logos";
import { ANNEE_MIN } from "./filtres";
import { milliers, montant } from "./montants";
import { type Rapport } from "./rapport";
import type { Point } from "@/components/Graphique";

const PRUNE = hex(CHARTE.couleurs.primaire);
const ENCRE = hex(CHARTE.couleurs.texte);
const GRIS = hex(CHARTE.couleurs.texteSecondaire);
const FOND = hex(CHARTE.couleurs.fondDoux);
const POLICE = CHARTE.police;
const W = 13.333;
const H = 7.5;

const fmt = (n: number) => new Intl.NumberFormat("fr-FR").format(n);
// « 0 € », euros sous 0,5 M€, millions au-delà (lib/montants.ts, demande du porteur du 18/12/2026)
const meur = (x: number | null) => montant(x);
const pct = (n: number, d: number) => {
  const v = d ? (100 * n) / d : 0;
  return `${new Intl.NumberFormat("fr-FR", { maximumFractionDigits: v < 10 ? 1 : 0 }).format(v)} %`;
};
const projets = (n: number) => `${fmt(n)} projet${n > 1 ? "s" : ""}`;
const couper = (t: string, n: number) => (t.length > n ? `${t.slice(0, n - 1)}…` : t);
const sansAccent = (s: string) => s.replace(/[’']/g, "'");

// Libellé d'axe sur plusieurs lignes plutôt que tronqué (demande du porteur du 16/12/2026) : lignes d'au plus
// « largeur » caractères coupées entre les mots, deux lignes au plus (au-delà, PowerPoint saute des étiquettes) ;
// seul un libellé plus long encore est abrégé. Il ne l'est pas quand il ne dépasse que de quelques caractères
// (TOLERANCE, demande du porteur du 18/12/2026) : la dernière ligne s'allonge et le libellé reste entier.
const TOLERANCE = 8;
export function replier(texte: string, largeur = 34, lignesMax = 3): string {
  const lignes: string[] = [];
  let l = "";
  for (const mot of texte.split(/\s+/).filter(Boolean)) {
    const e = l ? `${l} ${mot}` : mot;
    if (e.length > largeur && l) {
      lignes.push(l);
      l = mot;
    } else l = e;
  }
  if (l) lignes.push(l);
  if (lignes.length <= lignesMax) return lignes.join("\n");
  const garde = lignes.slice(0, lignesMax);
  const derniere = `${garde[lignesMax - 1]} ${lignes.slice(lignesMax).join(" ")}`;
  garde[lignesMax - 1] = derniere.length <= largeur + TOLERANCE ? derniere : couper(derniere, largeur);
  return garde.join("\n");
}

// Somme des points de même clé (filtre « Tous »), triés par valeur
function agreger(points: Point[], groupe?: string): Point[] {
  const m = new Map<string, Point>();
  for (const p of points.filter((x) => !groupe || x.groupe === groupe)) {
    const d = m.get(p.cle);
    m.set(p.cle, d ? { ...d, valeur: d.valeur + p.valeur } : { ...p });
  }
  return [...m.values()].sort((a, b) => b.valeur - a.valeur);
}

// finances : false pour un rapport sans montants (demande du porteur du 16/12/2026, D-42) : pas d'aide reçue dans les
// chiffres clés, le tableau des financeurs et la méthode ; les projets les plus récents remplacent ceux qui apportent
// le plus d'aide.
export async function presentation(r: Rapport, { finances = true }: { finances?: boolean } = {}): Promise<Buffer> {
  const pres = new PptxGenJS();
  pres.layout = "LAYOUT_WIDE";
  pres.author = `${CHARTE.nom} · ${CHARTE.service}`;
  pres.company = CHARTE.nom;
  pres.title = `Projets de recherche financés : ${r.titreSelection}`;
  pres.theme = { headFontFace: POLICE, bodyFontFace: POLICE };
  const c = r.v.chiffres;
  const g = r.g;

  const cadre = (titre: string, sousTitre: string | null, note: string) => {
    const s = pres.addSlide();
    s.background = { color: "FFFFFF" };
    // Ancré en bas : un titre de deux lignes monte sans déplacer le sous-titre ni le contenu
    s.addText(titre, { x: 0.6, y: 0.1, w: W - 1.2, h: 1.0, fontFace: POLICE, fontSize: 26, bold: true, color: ENCRE, margin: 0, valign: "bottom", isTextBox: true });
    if (sousTitre)
      s.addText(sousTitre, { x: 0.6, y: 1.12, w: W - 1.2, h: 0.45, fontFace: POLICE, fontSize: 15, color: PRUNE, margin: 0, isTextBox: true });
    s.addText(note, { x: 0.6, y: H - 0.62, w: W - 3.4, h: 0.42, fontFace: POLICE, fontSize: 10, color: GRIS, margin: 0, valign: "top", isTextBox: true });
    const lw = 1.45;
    s.addImage({ data: LOGO_PRUNE, x: W - 0.6 - lw, y: H - 0.38 - lw / RATIO_PRUNE, w: lw, h: lw / RATIO_PRUNE, altText: `Logo ${CHARTE.nom}` });
    return s;
  };

  // Barres horizontales, axe des catégories natif (libellé replié sur deux lignes). centrer : le graphique est centré
  // verticalement dans son cadre (blocs thématiques, demande du porteur du 18/12/2026). libellesGauche : graphique
  // « Thèmes les plus fréquents » seulement (demande du porteur du 18/12/2026) ; l'axe de PowerPoint centre les lignes
  // d'un libellé replié, donc les libellés y sont des zones de texte alignées sur un même bord gauche, une par barre,
  // et la zone de tracé est placée à la main (manualLayout « inner ») pour connaître la position de chaque barre.
  const barres = (
    s: PptxGenJS.Slide,
    points: Point[],
    box: { x: number; y: number; w: number; h: number },
    titre?: string,
    couleurs?: string[],
    { centrer = false, libellesGauche = false }: { centrer?: boolean; libellesGauche?: boolean } = {},
  ) => {
    if (titre) s.addText(titre, { x: box.x, y: box.y, w: box.w, h: 0.32, fontFace: POLICE, fontSize: 13, bold: true, color: PRUNE, margin: 0, isTextBox: true });
    const haut = titre ? box.y + 0.36 : box.y;
    const dispo = box.h - (titre ? 0.36 : 0);
    if (!points.length) {
      s.addText("Aucun projet pour cette sélection.", { x: box.x, y: haut, w: box.w, h: 0.4, fontFace: POLICE, fontSize: 12, color: GRIS, isTextBox: true });
      return;
    }
    // Hauteur selon le nombre de barres : des barres fines même quand il y en a peu
    const h = Math.min(dispo, 0.35 + points.length * 0.46);
    const y = centrer ? haut + (dispo - h) / 2 : haut;
    // PowerPoint dessine la première catégorie en bas : liste inversée pour garder le plus grand en haut
    const inv = [...points].reverse();
    const commun = {
      barDir: "bar" as const,
      chartColors: couleurs ?? [PRUNE],
      barGapWidthPct: 45,
      showValue: true,
      dataLabelPosition: "outEnd" as const,
      dataLabelColor: ENCRE,
      dataLabelFontSize: 10,
      dataLabelFontFace: POLICE,
      dataLabelFormatCode: "#,##0",
      valAxisHidden: true,
      valGridLine: { style: "none" as const },
      catGridLine: { style: "none" as const },
      showLegend: false,
    };
    if (!libellesGauche) {
      s.addChart(
        pres.ChartType.bar,
        [{ name: "Projets", labels: inv.map((p) => replier(sansAccent(p.libelle), box.w > 8 ? 70 : 42, 2)), values: inv.map((p) => p.valeur) }],
        { ...commun, x: box.x, y, w: box.w, h, catAxisLabelFrequency: "1", catAxisLabelColor: ENCRE, catAxisLabelFontSize: 9, catAxisLabelFontFace: POLICE },
      );
      return;
    }
    const libW = box.w * 0.47;
    const marge = 0.06; // part de la zone de tracé laissée aux valeurs en bout de barre
    const lay = { x: (libW + 0.1) / box.w, y: 0.02, w: 1 - (libW + 0.1) / box.w - marge, h: 0.96 };
    s.addChart(pres.ChartType.bar, [{ name: "Projets", labels: inv.map((p) => sansAccent(p.libelle)), values: inv.map((p) => p.valeur) }], {
      ...commun,
      x: box.x,
      y,
      w: box.w,
      h,
      layout: lay,
      catAxisHidden: true,
    });
    // Trait de l'axe, puis un libellé par barre, dans l'ordre d'affichage (le plus grand en haut)
    const traceY = y + lay.y * h;
    const traceH = lay.h * h;
    const pas = traceH / points.length;
    s.addShape(pres.ShapeType.line, { x: box.x + lay.x * box.w, y: traceY, w: 0, h: traceH, line: { color: "888888", width: 1 } });
    points.forEach((p, k) =>
      s.addText(couper(sansAccent(p.libelle), 120), {
        x: box.x,
        y: traceY + k * pas,
        w: libW,
        h: pas,
        fontFace: POLICE,
        fontSize: 9,
        color: ENCRE,
        align: "left",
        valign: "middle",
        margin: 0,
        isTextBox: true,
      }),
    );
  };

  // 1. Couverture
  {
    const s = pres.addSlide();
    s.background = { color: PRUNE };
    const lw = 2.6;
    s.addImage({ data: LOGO_BLANC, x: 0.7, y: 0.6, w: lw, h: lw / RATIO_BLANC, altText: `Logo ${CHARTE.nom}` });
    s.addText(`Projets de recherche financés à l'${CHARTE.nom}`, { x: 0.7, y: 2.55, w: 11.6, h: 1.7, fontFace: POLICE, fontSize: 40, bold: true, color: "FFFFFF", margin: 0, valign: "bottom", isTextBox: true });
    s.addText(`${r.parRecherche ? "Périmètre" : "Sélection"} : ${r.titreSelection}`, { x: 0.7, y: 4.4, w: 11.6, h: 0.9, fontFace: POLICE, fontSize: 20, color: "FFFFFF", margin: 0, valign: "top", isTextBox: true });
    // Date en bas à droite (demande du porteur du 18/12/2026) : 3,88 × 1,14 cm à 29,3 cm et 17,04 cm, corps 11
    const cm = (x: number) => x / 2.54;
    s.addText(r.dateCourte, { x: cm(29.3), y: cm(17.04), w: cm(3.88), h: cm(1.14), fontFace: POLICE, fontSize: 11, bold: true, color: "FFFFFF", margin: 0, align: "right", valign: "middle", isTextBox: true });
    s.addNotes(`Rapport édité depuis le tableau de bord « Projets de recherche financés ». Sélection : ${r.selection.map((x) => `${x.libelle} : ${x.valeur}`).join(" ; ")}. ${r.source}.`);
  }

  // 2. Chiffres clés et années
  {
    const pic = g.pic;
    // Titre et sous-titre inversés (demande du porteur du 18/12/2026) : la sélection en titre
    const s = cadre(
      `${r.titreSelection}`,
      `${projets(c.n_projets)} financé${c.n_projets > 1 ? "s" : ""}${pic ? `, un pic en ${pic.annee}` : ""}`,
      `${r.source}. Un projet est compté une fois. Année en cours provisoire.`,
    );
    const stats: [string, string, string][] = [
      [fmt(c.n_projets), "projets", "comptés une fois"],
      finances
        ? [meur(c.aide_recue), "d'aide reçue", `par le périmètre, connue pour ${pct(c.n_part_aide, c.n_participations)} des participations`]
        : [fmt(c.n_dispositifs), "dispositifs", `de ${c.n_financeurs} financeur${c.n_financeurs > 1 ? "s" : ""}`],
      [fmt(c.n_participations), "participations", "de laboratoires ou d'établissements du périmètre"],
    ];
    stats.forEach(([val, lib, det], i) => {
      const y = 1.85 + i * 1.6;
      s.addShape(pres.ShapeType.rect, { x: 0.6, y, w: 3.6, h: 1.4, fill: { color: FOND }, line: { color: FOND } });
      s.addText(val, { x: 0.8, y: y + 0.12, w: 3.3, h: 0.6, fontFace: POLICE, fontSize: 30, bold: true, color: PRUNE, margin: 0, isTextBox: true });
      s.addText([
        { text: `${lib} `, options: { bold: true, color: ENCRE } },
        { text: det, options: { color: GRIS } },
      ], { x: 0.8, y: y + 0.74, w: 3.3, h: 0.58, fontFace: POLICE, fontSize: 11, margin: 0, valign: "top", isTextBox: true });
    });
    const fids = ["ANR", "EC", "IDF"].filter((f) => r.v.series.some((x) => x.funder_id === f));
    const autres = r.v.series.some((x) => !["ANR", "EC", "IDF"].includes(x.funder_id));
    const ans = [...new Set(r.v.series.map((x) => x.annee))].sort((a, b) => a - b);
    const serie = (pred: (f: string) => boolean) => ans.map((a) => r.v.series.filter((x) => x.annee === a && pred(x.funder_id)).reduce((t, x) => t + x.n, 0));
    const donnees = [
      ...fids.map((f) => ({ name: nomCourt(f), labels: ans.map(String), values: serie((x) => x === f) })),
      ...(autres ? [{ name: "Autres", labels: ans.map(String), values: serie((x) => !["ANR", "EC", "IDF"].includes(x)) }] : []),
    ];
    s.addText("Projets par année d'appel et par financeur", { x: 4.7, y: 1.85, w: 8, h: 0.32, fontFace: POLICE, fontSize: 13, bold: true, color: PRUNE, margin: 0, isTextBox: true });
    if (ans.length)
      s.addChart(pres.ChartType.bar, donnees, {
        x: 4.6,
        y: 2.2,
        w: 8.1,
        h: 4.5,
        barDir: "col",
        barGrouping: "stacked",
        barGapWidthPct: 40,
        chartColors: [...fids.map((f) => hex(COULEUR_FINANCEUR[f])), ...(autres ? [hex(CHARTE.series.autre)] : [])],
        catAxisLabelColor: ENCRE,
        catAxisLabelFontSize: 10,
        catAxisLabelFontFace: POLICE,
        valAxisLabelColor: GRIS,
        valAxisLabelFontSize: 9,
        valAxisLabelFontFace: POLICE,
        valGridLine: { color: hex(CHARTE.couleurs.grille), size: 0.5 },
        catGridLine: { style: "none" },
        showLegend: true,
        legendPos: "b",
        legendFontFace: POLICE,
        legendFontSize: 10,
        legendColor: ENCRE,
      });
  }

  // 3. Financeurs
  {
    const fin = g.financeurs;
    const premier = fin[0];
    // Titre et sous-titre inversés (demande du porteur du 18/12/2026)
    const s = cadre(
      finances ? "Répartition des projets et de l'aide reçue par financeur" : "Répartition des projets par financeur",
      premier ? `${premier.libelle} finance ${pct(premier.valeur, c.n_projets)} des projets` : null,
      finances ? `${r.source}. Aide reçue : montant du financeur, à défaut celui de scanR pour les projets PIA.` : `${r.source}.`,
    );
    if (fin.length) {
      s.addChart(pres.ChartType.doughnut, [{ name: "Projets", labels: fin.map((p) => p.libelle), values: fin.map((p) => p.valeur) }], {
        x: 0.6,
        y: 1.75,
        w: 5.4,
        h: 4.9,
        holeSize: 58,
        chartColors: r.v.financeurs.map((x) => hex(COULEUR_FINANCEUR[x.cle] ?? CHARTE.series.autre)),
        showLegend: true,
        legendPos: "b",
        legendFontFace: POLICE,
        legendFontSize: 11,
        legendColor: ENCRE,
        showPercent: false, // les parts sont dans le tableau voisin : pas d'étiquettes superposées pour les petits financeurs
        showValue: false,
        dataLabelColor: "FFFFFF",
        dataLabelFontSize: 10,
        dataLabelFontFace: POLICE,
        dataBorder: { pt: 2, color: "FFFFFF" },
      });
      const lignes: PptxGenJS.TableRow[] = [
        ["Financeur", "Projets", "Part", ...(finances ? ["Aide reçue"] : [])].map((t) => ({ text: t, options: { bold: true, color: "FFFFFF", fill: { color: PRUNE }, fontFace: POLICE, fontSize: 12 } })),
        ...r.v.financeurs.map((x) =>
          [nomCourt(x.cle), fmt(x.n_projets), pct(x.n_projets, c.n_projets), ...(finances ? [meur(x.aide ?? null)] : [])].map((t, i) => ({
            text: t,
            options: { fontFace: POLICE, fontSize: 12, color: ENCRE, align: (i ? "right" : "left") as PptxGenJS.HAlign },
          })),
        ),
      ];
      s.addTable(lignes, { x: 6.5, y: 2.0, w: finances ? 6.2 : 4.7, colW: finances ? [2.6, 1.1, 1.0, 1.5] : [2.6, 1.1, 1.0], border: { type: "solid", pt: 0.5, color: hex(CHARTE.couleurs.trait) }, rowH: 0.42 });
    }
  }

  // 4. Dispositifs : familles × années d'appel en bulles (demande du porteur du 18/12/2026), comme le graphique en
  // bulles de la page Dispositifs. Formes natives (cercles et textes modifiables) : la surface d'une bulle est
  // proportionnelle au nombre de projets, sa couleur est celle du financeur.
  {
    const fam = agreger(g.familles).slice(0, 10);
    const s = cadre(
      "Répartition des projets par financeurs et par années",
      "Les dix familles de dispositifs qui financent le plus de projets, par année d'appel",
      `${r.source}. Dispositifs regroupés par libellé sans l'année d'appel (AAPG 2014 à 2026 réunis). Région Île-de-France, INCa, Anses : dispositif non publié. Surface des bulles proportionnelle au nombre de projets.`,
    );
    const ansB = [...new Set(g.cellules.filter((x) => fam.some((f) => f.cle === x.ligne)).map((x) => x.x))].sort((a, b) => a - b);
    if (!fam.length || !ansB.length) {
      s.addText("Aucun projet pour cette sélection.", { x: 0.6, y: 1.9, w: 8, h: 0.4, fontFace: POLICE, fontSize: 12, color: GRIS, isTextBox: true });
    } else {
      const xLib = 0.6;
      const wLib = 4.0;
      const x0 = 4.8;
      const xTot = 12.05;
      const colW = (xTot - 0.15 - x0) / ansB.length;
      const y0 = 2.25;
      const rowH = Math.min(0.42, (6.3 - y0) / fam.length);
      const vmax = Math.max(...g.cellules.filter((x) => fam.some((f) => f.cle === x.ligne)).map((x) => x.valeur), 1);
      const dmax = Math.min(rowH, colW) * 0.92;
      const trait = hex(CHARTE.couleurs.trait);
      ansB.forEach((a, j) =>
        s.addText(String(a), { x: x0 + j * colW, y: 1.85, w: colW, h: 0.3, fontFace: POLICE, fontSize: 10, bold: true, color: ENCRE, align: "center", margin: 0, isTextBox: true }),
      );
      s.addText("Total", { x: xTot, y: 1.85, w: 0.65, h: 0.3, fontFace: POLICE, fontSize: 10, bold: true, color: ENCRE, align: "right", margin: 0, isTextBox: true });
      fam.forEach((f, i) => {
        const y = y0 + i * rowH;
        const couleur = hex(COULEUR_FINANCEUR[f.cle.split("|")[0]] ?? CHARTE.series.autre);
        s.addShape(pres.ShapeType.line, { x: xLib, y: y + rowH, w: xTot + 0.65 - xLib, h: 0, line: { color: trait, width: 0.5 } });
        s.addText(replier(sansAccent(f.libelle), 52, 2), { x: xLib, y, w: wLib, h: rowH, fontFace: POLICE, fontSize: 9, color: ENCRE, margin: 0, valign: "middle", isTextBox: true });
        ansB.forEach((a, j) => {
          const v = g.cellules.find((x) => x.ligne === f.cle && x.x === a)?.valeur ?? 0;
          if (!v) return;
          const d = Math.max(0.12, dmax * Math.sqrt(v / vmax));
          const cx = x0 + j * colW + colW / 2;
          const cy = y + rowH / 2;
          s.addShape(pres.ShapeType.ellipse, { x: cx - d / 2, y: cy - d / 2, w: d, h: d, fill: { color: couleur }, line: { color: "FFFFFF", width: 0.75 } });
          if (d >= 0.26)
            s.addText(fmt(v), { x: cx - d / 2, y: cy - d / 2, w: d, h: d, fontFace: POLICE, fontSize: 9, bold: true, color: "FFFFFF", align: "center", valign: "middle", margin: 0, isTextBox: true });
          else
            s.addText(fmt(v), { x: cx + d / 2 + 0.03, y: cy - 0.12, w: 0.4, h: 0.24, fontFace: POLICE, fontSize: 8, color: GRIS, align: "left", valign: "middle", margin: 0, isTextBox: true });
        });
        s.addText(fmt(f.valeur), { x: xTot, y, w: 0.65, h: rowH, fontFace: POLICE, fontSize: 10, bold: true, color: ENCRE, align: "right", valign: "middle", margin: 0, isTextBox: true });
      });
      // Légende des financeurs présents
      const presents = [...new Set(fam.map((f) => f.cle.split("|")[0]))];
      let xl = x0;
      const yl = y0 + fam.length * rowH + 0.12;
      for (const code of presents) {
        s.addShape(pres.ShapeType.ellipse, { x: xl, y: yl + 0.06, w: 0.14, h: 0.14, fill: { color: hex(COULEUR_FINANCEUR[code] ?? CHARTE.series.autre) }, line: { color: "FFFFFF", width: 0 } });
        const nom = nomCourt(code);
        s.addText(nom, { x: xl + 0.2, y: yl, w: 0.12 * nom.length + 0.3, h: 0.26, fontFace: POLICE, fontSize: 10, color: ENCRE, margin: 0, valign: "middle", isTextBox: true });
        xl += 0.2 + 0.1 * nom.length + 0.45;
      }
    }
  }

  // 4 bis. Blocs du thème versionné (demande du porteur du 18/12/2026, sur le modèle d'un livrable de la direction) :
  // projets de la sélection par bloc de la requête ; un projet peut relever de plusieurs blocs.
  if (r.blocs.length) {
    const periode = `${r.filtres.debut ?? ANNEE_MIN}-${r.filtres.fin ?? "aujourd'hui"}`;
    const rattachements = r.blocs.reduce((t, b) => t + b.n_projets, 0);
    const s = cadre(
      "Classement des projets par thématiques",
      `Nombre de projets ${periode} par bloc thématique`,
      `${r.source}. Blocs de la requête versionnée du thème, mêmes termes et mêmes règles que le tableau de bord.`,
    );
    barres(
      s,
      r.blocs.map((b) => ({ cle: b.code, libelle: b.libelle, valeur: b.n_projets })),
      { x: 0.6, y: 1.75, w: 12.1, h: 4.4 },
      undefined,
      undefined,
      { centrer: true },
    );
    if (rattachements > c.n_projets)
      s.addText(`Certains projets relèvent de plusieurs blocs (${fmt(rattachements)} rattachements pour ${projets(c.n_projets)}).`, {
        x: 0.6,
        y: 6.3,
        w: W - 3.4,
        h: 0.3,
        fontFace: POLICE,
        fontSize: 11,
        color: ENCRE,
        margin: 0,
        isTextBox: true,
      });
  }

  // 5. Thématiques des financeurs
  {
    const anr = agreger(g.themes, "ANR").slice(0, 10);
    const ue = agreger(g.themes, "Commission européenne").slice(0, 10);
    // Titres de la demande du porteur du 18/12/2026
    const noms = [anr.length ? "ANR" : null, ue.length ? "Commission européenne" : null].filter(Boolean);
    const s = cadre(
      "Détail des thématiques scientifiques",
      noms.length ? `Par thématique des financeurs (${noms.join(", ")})` : "Par thématique des financeurs",
      `${r.source}. ${["ANR", "Commission européenne"].filter((k) => g.notesThemes[k]).map((k) => `${k} : ${g.notesThemes[k]}`).join(" ")}`,
    );
    if (ue.length) {
      barres(s, anr, { x: 0.6, y: 1.75, w: 6.0, h: 4.95 }, "ANR : comités d'évaluation", [COULEUR_FINANCEUR.ANR.slice(1)]);
      barres(s, ue, { x: 6.8, y: 1.75, w: 5.9, h: 4.95 }, "Commission européenne : actions et piliers", [COULEUR_FINANCEUR.EC.slice(1)]);
    } else barres(s, anr, { x: 0.6, y: 1.75, w: 12.1, h: 4.95 }, "ANR : comités d'évaluation", [COULEUR_FINANCEUR.ANR.slice(1)]);
  }

  // 5 bis. Thèmes des projets (D-32), si calculés
  if (g.sujets.length) {
    const sujets = agreger(g.sujets).slice(0, 10);
    const champs = agreger(g.champs).slice(0, 10);
    // Titres de la demande du porteur du 18/12/2026 ; la couverture du calcul passe dans la note
    const s = cadre(
      "Thématiques scientifiques par clusters",
      "Thématiques scientifiques calculées à partir des titres et résumés des projets financés.",
      `${r.source}. Thèmes OpenAlex calculés pour ${projets(r.v.classes)} sur ${fmt(c.n_projets)} (${pct(r.v.classes, c.n_projets)}), au plus trois par projet. Similarité entre le texte des projets et les thèmes d'OpenAlex (méthode crisalid-taxi, modèle multilingual-e5-small). Libellés traduits en français par un modèle servi par ILaaS, en anglais quand la traduction manque.`,
    );
    barres(s, champs, { x: 0.6, y: 1.75, w: 5.6, h: 4.95 }, "Champs disciplinaires");
    barres(s, sujets, { x: 6.4, y: 1.75, w: 6.3, h: 4.95 }, "Thèmes les plus fréquents", undefined, { libellesGauche: true });
  }

  // 6. Où se situent les projets
  {
    const labos = agreger(g.labos).slice(0, 10);
    const noeuds = agreger(g.noeuds).slice(0, 10);
    const s = cadre(
      labos[0] ? `${labos[0].libelle} en tête des laboratoires (${projets(labos[0].valeur)})` : "Où se situent les projets",
      "Projets par périmètre institutionnel et laboratoires les plus présents",
      `${r.source}. Comptage de présence : un projet compte dans chaque périmètre et chaque laboratoire où il a une participation.`,
    );
    barres(s, noeuds, { x: 0.6, y: 1.75, w: 6.0, h: 4.95 }, "Par périmètre institutionnel");
    barres(s, labos, { x: 6.8, y: 1.75, w: 5.9, h: 4.95 }, "Laboratoires les plus présents");
  }

  // 7. Principaux projets par aide reçue (sans montants : les plus récents)
  {
    const top = finances
      ? [...r.projets].filter((p) => p.aide_recue !== null).sort((a, b) => (b.aide_recue ?? 0) - (a.aide_recue ?? 0)).slice(0, 10)
      : [...r.projets].sort((a, b) => (b.call_year ?? 0) - (a.call_year ?? 0)).slice(0, 10);
    const s = cadre(
      finances ? "Les projets qui apportent le plus d'aide au périmètre" : "Les projets les plus récents",
      finances ? "Dix premiers projets de la sélection par aide reçue par le périmètre" : "Dix projets de la sélection, par année d'appel décroissante",
      `${r.source}. Liste complète dans l'export Excel (onglet Projets) et sur la page Projets.`,
    );
    const lignes: PptxGenJS.TableRow[] = [
      ["Acronyme", "Titre", "Financeur", "Année", ...(finances ? ["Aide reçue"] : [])].map((t) => ({ text: t, options: { bold: true, color: "FFFFFF", fill: { color: PRUNE }, fontFace: POLICE, fontSize: 11 } })),
      ...top.map((p) =>
        [p.acronym ?? p.project_id, couper(p.title ?? "", 170), nomCourt(p.funder_id), String(p.call_year ?? ""), ...(finances ? [milliers(p.aide_recue)] : [])].map((t, i) => ({
          text: t,
          options: { fontFace: POLICE, fontSize: 10, color: ENCRE, align: (i >= 3 ? "right" : "left") as PptxGenJS.HAlign, valign: "middle" as PptxGenJS.VAlign },
        })),
      ),
    ];
    if (top.length) s.addTable(lignes, { x: 0.6, y: 1.75, w: 12.1, colW: finances ? [1.7, 6.6, 1.9, 0.8, 1.1] : [1.7, 7.7, 1.9, 0.8], border: { type: "solid", pt: 0.5, color: hex(CHARTE.couleurs.trait) }, rowH: 0.42 });
    else s.addText(finances ? "Aucune aide publiée pour cette sélection." : "Aucun projet pour cette sélection.", { x: 0.6, y: 1.9, w: 8, h: 0.4, fontFace: POLICE, fontSize: 12, color: GRIS, isTextBox: true });
  }

  // 8. Méthodologie (trois encadrés, comme la dernière diapositive du modèle), textes de la maquette du porteur du
  // 18/12/2026 : intertitres, puis listes à puces
  {
    const s = cadre("Méthodologie", "Un même protocole, relancé à chaque mise à jour des données ouvertes", `${r.source}. Détail : page Méthode du tableau de bord.`);
    const m = r.v.methode;
    const revue = m.revue.reduce((t, x) => t + x.n_participations, 0);
    type Para = { t: string; puce?: boolean; espace?: boolean };
    const blocs: { titre: string; paras: Para[] }[] = [
      {
        titre: "Sources",
        paras: [
          { t: "Données couvertes :" },
          { t: "Récupérées à partir des données ouvertes. Le détail des sources utilisées est disponible dans le fichier Excel (dernier onglet)." },
          { t: "Données utilisées :", espace: true },
          { t: "projets de l'ANR depuis 2010 (data.gouv.fr, data.anr.fr) ;", puce: true },
          { t: "projets européens depuis 2014 (PCRI du ministère, CORDIS), participations complétées par scanR ;", puce: true },
          { t: "financements de la Région Île-de-France et fondations extraits de la base scanR.", puce: true },
          { t: "Licences et droits : CC0 et licence ODbL, avec mention des producteurs.", espace: true },
        ],
      },
      {
        titre: "Périmètre et rattachement",
        paras: [
          { t: "Méthode de décompte et de rattachement :" },
          { t: "Un projet est compté une fois, même s'il réunit plusieurs laboratoires du périmètre. Une participation publiée par plusieurs sources n'est comptée qu'une fois.", puce: true },
          { t: "Par identifiant exact (RNSR, SIREN, PIC, ROR, Paysage), par la succession d'un laboratoire fermé publiée par le RNSR ou par un nom reconnu d'établissement du site.", puce: true },
          { t: "Un organisme national sans laboratoire identifié n'est pas compté ; les centres des organismes du site sont montrés à part.", puce: true },
          { t: "Limites connues :", espace: true },
          {
            t: `Dans la sélection : ${projets(m.alias_seul)} (${pct(m.alias_seul, c.n_projets)}) ne ${m.alias_seul > 1 ? "tiennent" : "tient"} au périmètre que par un nom d'établissement, à valider${m.ua_seule > 0 ? ` ; ${projets(m.ua_seule)} que par l'UVSQ ou l'Université d'Évry sans laboratoire` : ""}.`,
          },
          { t: `Sur toute la base, ${fmt(revue)} participation${revue > 1 ? "s" : ""} d'organismes nationaux sans laboratoire ${revue > 1 ? "restent" : "reste"} en revue, non comptée${revue > 1 ? "s" : ""}.` },
        ],
      },
      finances
        ? {
            titre: "Aide reçue et limites",
            paras: [
              { t: "Les montants affichés correspondent aux montants publiés par le financeur pour chaque partenaire. Les données sont extraites de :" },
              { t: "la base de données de l'ANR ;", puce: true },
              { t: "montants publiés par scanR, retenus s'ils ne dépassent pas l'aide totale du projet ;", puce: true },
              { t: "une participation publiée par plusieurs sources n'est comptée qu'une fois.", puce: true },
              { t: "Limites connues :", espace: true },
              { t: `Dans la sélection, ${meur(c.aide_a_defaut ?? 0)} sur ${meur(c.aide_recue)} viennent de scanR.`, puce: true },
              { t: "L'ANR ne publie pas la date de fin de ses projets.", puce: true },
              { t: "La Région Île-de-France, l'INCa et l'Anses ne publient pas de dispositif ; l'année en cours est provisoire.", puce: true },
            ],
          }
        : {
            titre: "Limites",
            paras: [
              { t: "L'ANR ne publie pas la date de fin de ses projets.", puce: true },
              { t: "La Région Île-de-France, l'INCa et l'Anses ne publient pas de dispositif ; l'année en cours est provisoire.", puce: true },
            ],
          },
    ];
    blocs.forEach((b, i) => {
      const x = 0.6 + i * 4.1;
      s.addShape(pres.ShapeType.rect, { x, y: 1.8, w: 3.85, h: 4.85, fill: { color: FOND }, line: { color: FOND } });
      s.addText(b.titre, { x: x + 0.2, y: 1.95, w: 3.45, h: 0.4, fontFace: POLICE, fontSize: 15, bold: true, color: PRUNE, margin: 0, isTextBox: true });
      s.addText(
        b.paras.map((p, k) => ({
          text: p.t,
          options: {
            bullet: p.puce ? { indent: 12 } : false,
            breakLine: k < b.paras.length - 1,
            paraSpaceBefore: p.espace ? 8 : 0,
            paraSpaceAfter: 3,
          },
        })),
        { x: x + 0.2, y: 2.45, w: 3.45, h: 4.05, fontFace: POLICE, fontSize: 10.5, color: ENCRE, margin: 0, valign: "top", isTextBox: true },
      );
    });
    s.addNotes(`Sélection : ${r.selection.map((x) => `${x.libelle} : ${x.valeur}`).join(" ; ")}.`);
  }

  const brut = (await pres.write({ outputType: "nodebuffer" })) as Buffer;
  // Sans entrées de dossiers dans l'archive : elles empêchent l'ouverture ou la coédition dans un service en ligne
  const zip = await JSZip.loadAsync(brut);
  const propre = new JSZip();
  for (const [nom, f] of Object.entries(zip.files)) if (!f.dir) propre.file(nom, await f.async("nodebuffer"), { createFolders: false });
  return propre.generateAsync({ type: "nodebuffer", compression: "DEFLATE" });
}
