// Export PowerPoint de la sélection, sur le modèle du rapport institutionnel handicap_GEUPSaclay (décembre 2026) et du
// gabarit app/templates/modele_paris-saclay.pptx (D-08) : couverture prune avec logo blanc, diapositives à titre-message
// et sous-titre prune, graphiques natifs (modifiables dans PowerPoint), note de source, petit logo prune en bas à droite.
import JSZip from "jszip";
import PptxGenJS from "pptxgenjs";
import { CHARTE, hex } from "@/charte";
import { COULEUR_FINANCEUR, nomCourt } from "./couleurs";
import { LOGO_BLANC, LOGO_PRUNE, RATIO_BLANC, RATIO_PRUNE } from "./logos";
import { METHODE, type Rapport } from "./rapport";
import type { Point } from "@/components/Graphique";

const PRUNE = hex(CHARTE.couleurs.primaire);
const ENCRE = hex(CHARTE.couleurs.texte);
const GRIS = hex(CHARTE.couleurs.texteSecondaire);
const FOND = hex(CHARTE.couleurs.fondDoux);
const POLICE = CHARTE.police;
const W = 13.333;
const H = 7.5;

const fmt = (n: number) => new Intl.NumberFormat("fr-FR").format(n);
const meur = (x: number | null) => (x === null ? "non publiée" : `${new Intl.NumberFormat("fr-FR", { maximumFractionDigits: 1 }).format(x / 1e6)} M€`);
const pct = (n: number, d: number) => {
  const v = d ? (100 * n) / d : 0;
  return `${new Intl.NumberFormat("fr-FR", { maximumFractionDigits: v < 10 ? 1 : 0 }).format(v)} %`;
};
const projets = (n: number) => `${fmt(n)} projet${n > 1 ? "s" : ""}`;
const couper = (t: string, n: number) => (t.length > n ? `${t.slice(0, n - 1)}…` : t);
const sansAccent = (s: string) => s.replace(/[’']/g, "'");

// Libellé d'axe sur plusieurs lignes plutôt que tronqué (demande du porteur du 16/12/2026) : lignes d'au plus
// « largeur » caractères coupées entre les mots, deux lignes au plus (au-delà, PowerPoint saute des étiquettes) ;
// seul un libellé plus long encore est abrégé.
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
  garde[lignesMax - 1] = couper(`${garde[lignesMax - 1]} ${lignes.slice(lignesMax).join(" ")}`, largeur);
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
    s.addText(titre, { x: 0.6, y: 0.35, w: W - 1.2, h: 0.75, fontFace: POLICE, fontSize: 26, bold: true, color: ENCRE, margin: 0, valign: "bottom", isTextBox: true });
    if (sousTitre)
      s.addText(sousTitre, { x: 0.6, y: 1.12, w: W - 1.2, h: 0.45, fontFace: POLICE, fontSize: 15, color: PRUNE, margin: 0, isTextBox: true });
    s.addText(note, { x: 0.6, y: H - 0.62, w: W - 3.4, h: 0.42, fontFace: POLICE, fontSize: 10, color: GRIS, margin: 0, valign: "top", isTextBox: true });
    const lw = 1.45;
    s.addImage({ data: LOGO_PRUNE, x: W - 0.6 - lw, y: H - 0.38 - lw / RATIO_PRUNE, w: lw, h: lw / RATIO_PRUNE, altText: `Logo ${CHARTE.nom}` });
    return s;
  };

  const barres = (s: PptxGenJS.Slide, points: Point[], box: { x: number; y: number; w: number; h: number }, titre?: string, couleurs?: string[]) => {
    if (titre) s.addText(titre, { x: box.x, y: box.y, w: box.w, h: 0.32, fontFace: POLICE, fontSize: 13, bold: true, color: PRUNE, margin: 0, isTextBox: true });
    const y = titre ? box.y + 0.36 : box.y;
    if (!points.length) {
      s.addText("Aucun projet pour cette sélection.", { x: box.x, y, w: box.w, h: 0.4, fontFace: POLICE, fontSize: 12, color: GRIS, isTextBox: true });
      return;
    }
    // PowerPoint dessine la première catégorie en bas : liste inversée pour garder le plus grand en haut
    const inv = [...points].reverse();
    s.addChart(
      pres.ChartType.bar,
      [{ name: "Projets", labels: inv.map((p) => replier(sansAccent(p.libelle), box.w > 8 ? 70 : 42, 2)), values: inv.map((p) => p.valeur) }],
      {
        x: box.x,
        y,
        w: box.w,
        // Hauteur selon le nombre de barres : des barres fines même quand il y en a peu
        h: Math.min(box.h - (titre ? 0.36 : 0), 0.35 + points.length * 0.46),
        catAxisLabelFrequency: "1",
        barDir: "bar",
        chartColors: couleurs ?? [PRUNE],
        barGapWidthPct: 45,
        showValue: true,
        dataLabelPosition: "outEnd",
        dataLabelColor: ENCRE,
        dataLabelFontSize: 10,
        dataLabelFontFace: POLICE,
        dataLabelFormatCode: "#,##0",
        catAxisLabelColor: ENCRE,
        catAxisLabelFontSize: 9,
        catAxisLabelFontFace: POLICE,
        valAxisHidden: true,
        valGridLine: { style: "none" },
        catGridLine: { style: "none" },
        showLegend: false,
      },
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
    s.addText(r.dateEdition, { x: 0.7, y: 6.2, w: 8, h: 0.45, fontFace: POLICE, fontSize: 16, bold: true, color: "FFFFFF", margin: 0, isTextBox: true });
    s.addNotes(`Rapport édité depuis le tableau de bord « Projets de recherche financés ». Sélection : ${r.selection.map((x) => `${x.libelle} : ${x.valeur}`).join(" ; ")}. ${r.source}.`);
  }

  // 2. Chiffres clés et années
  {
    const pic = g.pic;
    const s = cadre(
      `${projets(c.n_projets)} financé${c.n_projets > 1 ? "s" : ""}${pic ? `, un pic en ${pic.annee}` : ""}`,
      `${r.titreSelection}`,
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
    const s = cadre(
      premier ? `${premier.libelle} finance ${pct(premier.valeur, c.n_projets)} des projets` : "Répartition par financeur",
      finances ? "Répartition des projets et de l'aide reçue par financeur" : "Répartition des projets par financeur",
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

  // 4. Dispositifs
  {
    const fam = agreger(g.familles).slice(0, 10);
    const s = cadre(
      fam[0] ? `${fam[0].libelle} : ${projets(fam[0].valeur)}` : "Dispositifs de financement",
      "Les dix familles de dispositifs qui financent le plus de projets (toutes années d'appel)",
      `${r.source}. Dispositifs regroupés par libellé sans l'année d'appel (AAPG 2014 à 2026 réunis). Région Île-de-France, INCa, Anses : dispositif non publié.`,
    );
    barres(s, fam, { x: 0.6, y: 1.75, w: 12.1, h: 4.95 });
  }

  // 5. Thématiques des financeurs
  {
    const anr = agreger(g.themes, "ANR").slice(0, 10);
    const ue = agreger(g.themes, "Commission européenne").slice(0, 10);
    const s = cadre(
      anr[0] ? `Comités de l'ANR : ${anr[0].libelle.split(" · ")[0]} en tête (${projets(anr[0].valeur)})` : "Thématiques des financeurs",
      anr[0] ? `${couper(anr[0].libelle, 110)} ; dix premières thématiques publiées par financeur` : "Thématiques publiées par les financeurs",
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
    const s = cadre(
      `${champs[0]?.libelle ?? "Thèmes"} : le premier champ des projets (${projets(champs[0]?.valeur ?? 0)})`,
      `Thèmes OpenAlex calculés pour ${projets(r.v.classes)} sur ${fmt(c.n_projets)} (${pct(r.v.classes, c.n_projets)}), au plus trois par projet`,
      `${r.source}. Similarité entre le texte des projets et les thèmes d'OpenAlex (méthode crisalid-taxi, modèle multilingual-e5-small). Libellés traduits en français par un modèle servi par ILaaS, en anglais quand la traduction manque.`,
    );
    barres(s, champs, { x: 0.6, y: 1.75, w: 5.6, h: 4.95 }, "Champs disciplinaires");
    barres(s, sujets, { x: 6.4, y: 1.75, w: 6.3, h: 4.95 }, "Thèmes les plus fréquents");
  }

  // 6. Où se situent les projets
  {
    const labos = agreger(g.labos).slice(0, 10);
    // Vue de base des périmètres : ordre de la définition ; détail d'un périmètre : par nombre de projets
    const noeuds = (r.v.vuePerimetres.type === "base" ? g.noeuds : agreger(g.noeuds)).slice(0, 10);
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
        [p.acronym ?? p.project_id, couper(p.title ?? "", 170), nomCourt(p.funder_id), String(p.call_year ?? ""), ...(finances ? [meur(p.aide_recue)] : [])].map((t, i) => ({
          text: t,
          options: { fontFace: POLICE, fontSize: 10, color: ENCRE, align: (i >= 3 ? "right" : "left") as PptxGenJS.HAlign, valign: "middle" as PptxGenJS.VAlign },
        })),
      ),
    ];
    if (top.length) s.addTable(lignes, { x: 0.6, y: 1.75, w: 12.1, colW: finances ? [1.7, 6.6, 1.9, 0.8, 1.1] : [1.7, 7.7, 1.9, 0.8], border: { type: "solid", pt: 0.5, color: hex(CHARTE.couleurs.trait) }, rowH: 0.42 });
    else s.addText(finances ? "Aucune aide publiée pour cette sélection." : "Aucun projet pour cette sélection.", { x: 0.6, y: 1.9, w: 8, h: 0.4, fontFace: POLICE, fontSize: 12, color: GRIS, isTextBox: true });
  }

  // 8. Méthodologie (trois encadrés, comme la dernière diapositive du modèle)
  {
    const s = cadre("Méthodologie", "Un même protocole, relancé à chaque mise à jour des données ouvertes", `${r.source}. Détail : page Méthode du tableau de bord.`);
    const m = r.v.methode;
    const revue = m.revue.reduce((t, x) => t + x.n_participations, 0);
    const blocs = [
      { titre: "Sources", texte: `${METHODE[0].texte} ${METHODE[4].texte}` },
      {
        titre: "Périmètre et rattachement",
        texte: `${METHODE[1].texte} ${METHODE[2].texte} Dans la sélection : ${projets(m.alias_seul)} (${pct(m.alias_seul, c.n_projets)}) ne ${m.alias_seul > 1 ? "tiennent" : "tient"} au périmètre que par un nom d'établissement, à valider${m.ua_seule > 0 ? ` ; ${projets(m.ua_seule)} que par l'UVSQ ou l'Université d'Évry sans laboratoire` : ""}. Sur toute la base, ${fmt(revue)} participation${revue > 1 ? "s" : ""} d'organismes nationaux sans laboratoire ${revue > 1 ? "restent" : "reste"} en revue, non comptées.`,
      },
      finances
        ? {
            titre: "Aide reçue et limites",
            texte: `${METHODE[3].texte} Dans la sélection, ${meur(c.aide_a_defaut ?? 0)} sur ${meur(c.aide_recue)} viennent de scanR. ${METHODE[5].texte}`,
          }
        : { titre: "Limites", texte: METHODE[5].texte },
    ];
    blocs.forEach((b, i) => {
      const x = 0.6 + i * 4.1;
      s.addShape(pres.ShapeType.rect, { x, y: 1.8, w: 3.85, h: 4.85, fill: { color: FOND }, line: { color: FOND } });
      s.addText(b.titre, { x: x + 0.2, y: 1.95, w: 3.45, h: 0.4, fontFace: POLICE, fontSize: 15, bold: true, color: PRUNE, margin: 0, isTextBox: true });
      s.addText(b.texte, { x: x + 0.2, y: 2.4, w: 3.45, h: 4.1, fontFace: POLICE, fontSize: 10.5, color: ENCRE, margin: 0, valign: "top", isTextBox: true, paraSpaceAfter: 4 });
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
