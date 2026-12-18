// Export Excel de la sélection : un onglet par facette des données, plus Rapport, Méthodologie et Sources.
// En-têtes à la charte (prune, texte blanc), première ligne figée, filtres automatiques, formats français.
import ExcelJS from "exceljs";
import { CHARTE, hex } from "@/charte";
import { nomCourt } from "./couleurs";
import { champFr, domaineFr } from "./openalex";
import { couverture } from "./data";
import { METHODE, SOURCES_RAPPORT, type Rapport } from "./rapport";

const PRUNE = `FF${hex(CHARTE.couleurs.primaire)}`;
const ENCRE = "FF313E48";
const ENTIER = "#,##0";
const EUROS = '#,##0" €"';
const entier = (n: number) => new Intl.NumberFormat("fr-FR").format(n); // séparateur des milliers à la française
const projets = (n: number) => `${entier(n)} projet${n > 1 ? "s" : ""}`;
const PRESENCE: Record<string, string> = { complet: "Complet", partiel: "Partiel", absent: "Absent" };
const ORDRE_PRESENCE = ["complet", "partiel", "absent"];
// Ordre des onglets (demande du porteur du 18/12/2026, d'après son classeur de référence) : le rapport, puis où se
// situent les projets, puis les projets et leurs financements, enfin la méthode et les sources
const ORDRE_ONGLETS = [
  "Rapport",
  "Périmètres",
  "Institutions",
  "Laboratoires",
  "Années",
  "Projets",
  "Financeurs",
  "Dispositifs",
  "Familles par année",
  "Thématiques",
  "Thèmes OpenAlex",
  "Méthodologie",
  "Sources",
];

type Col = { titre: string; largeur: number; format?: string };

function feuille(wb: ExcelJS.Workbook, nom: string, cols: Col[], lignes: (string | number | null | ExcelJS.CellHyperlinkValue)[][]) {
  const ws = wb.addWorksheet(nom, { views: [{ state: "frozen", ySplit: 1 }] });
  ws.columns = cols.map((c) => ({ header: c.titre, width: c.largeur, style: c.format ? { numFmt: c.format } : {} }));
  const h = ws.getRow(1);
  h.font = { bold: true, color: { argb: "FFFFFFFF" }, name: "Open Sans" };
  h.fill = { type: "pattern", pattern: "solid", fgColor: { argb: PRUNE } };
  h.alignment = { vertical: "middle", wrapText: true };
  h.height = 30;
  for (const l of lignes) ws.addRow(l);
  ws.autoFilter = { from: { row: 1, column: 1 }, to: { row: 1, column: cols.length } };
  ws.eachRow((r, i) => {
    if (i > 1) r.font = { name: "Open Sans", color: { argb: ENCRE } };
  });
  return ws;
}

// origine : adresse du site, gardée pour rétablir les liens vers les fiches (parking lot du 18/12/2026)
export async function classeur(r: Rapport, _origine: string): Promise<Buffer> {
  const wb = new ExcelJS.Workbook();
  wb.creator = `Projets de recherche financés · ${CHARTE.nom}`;
  wb.created = new Date();
  const c = r.v.chiffres;

  // Rapport : sélection et chiffres clés
  const ws = wb.addWorksheet("Rapport", { views: [{ showGridLines: false }] });
  ws.columns = [{ width: 34 }, { width: 70 }];
  ws.addRow([`Projets de recherche financés · ${CHARTE.nom}`]).font = { bold: true, size: 16, color: { argb: PRUNE }, name: "Open Sans" };
  ws.addRow([`Rapport de la sélection : ${r.titreSelection}`]).font = { size: 12, color: { argb: ENCRE }, name: "Open Sans" };
  ws.addRow([`Édité le ${r.dateEdition} ; données mises à jour le ${r.v.miseAJour ?? "?"}`]).font = { italic: true, color: { argb: "FF656E76" } };
  ws.addRow([]);
  ws.addRow(["Sélection"]).font = { bold: true, color: { argb: PRUNE } };
  for (const s of r.selection) ws.addRow([s.libelle, s.valeur]);
  ws.addRow([]);
  ws.addRow(["Chiffres clés"]).font = { bold: true, color: { argb: PRUNE } };
  const cles: [string, number | null, string][] = [
    ["Projets (comptés une fois)", c.n_projets, ENTIER],
    ["Participations du périmètre", c.n_participations, ENTIER],
    ["Aide reçue par le périmètre (euros)", c.aide_recue === null ? null : Math.round(c.aide_recue), EUROS],
    ["dont reprise de scanR (projets PIA)", c.aide_a_defaut === null ? 0 : Math.round(c.aide_a_defaut), EUROS],
    ["Participations dont l'aide est connue", c.n_part_aide, ENTIER],
    ["Dispositifs", c.n_dispositifs, ENTIER],
    ["Financeurs", c.n_financeurs, ENTIER],
  ];
  for (const [l, v, fmt] of cles) {
    const row = ws.addRow([l, v]);
    row.getCell(2).numFmt = fmt;
    row.getCell(2).alignment = { horizontal: "left" };
  }
  if (r.v.centres) ws.addRow(["Centres des organismes du site (à part)", `${r.v.centres} projets de plus`]);
  ws.addRow([]);
  ws.addRow([`Onglets : ${ORDRE_ONGLETS.slice(1).join(", ")}.`]).font = {
    italic: true,
    color: { argb: "FF656E76" },
  };
  ws.getColumn(2).alignment = { wrapText: true, vertical: "top" };

  // Projets : identifiant sans lien vers la fiche jusqu'à la livraison de l'application (demande du porteur du
  // 18/12/2026, rétablissement inscrit au parking lot) ; laboratoires du périmètre qui participent au projet
  feuille(
    wb,
    "Projets",
    [
      { titre: "Projet", largeur: 26 },
      { titre: "Acronyme", largeur: 16 },
      { titre: "Titre", largeur: 60 },
      { titre: "Financeur", largeur: 22 },
      { titre: "Dispositif", largeur: 36 },
      { titre: "Code du dispositif", largeur: 16 },
      { titre: "Type", largeur: 14 },
      { titre: "Année d'appel", largeur: 10, format: "0" },
      { titre: "Rôle du périmètre", largeur: 18 },
      { titre: "Laboratoires", largeur: 30 },
      { titre: "Aide reçue par le périmètre (euros)", largeur: 18, format: EUROS },
    ],
    r.projets.map((p) => [
      p.project_id,
      p.acronym,
      p.title,
      nomCourt(p.funder_id),
      p.dispositif,
      p.dispositif_code,
      p.instrument_detail,
      p.call_year,
      p.roles,
      p.laboratoires ?? null,
      p.aide_recue === null ? null : Math.round(p.aide_recue),
    ]),
  );

  // Années × financeurs
  const fids = [...new Set(r.v.series.map((s) => s.funder_id))];
  const ans = [...new Set(r.v.series.map((s) => s.annee))].sort((a, b) => a - b);
  feuille(
    wb,
    "Années",
    [{ titre: "Année d'appel", largeur: 12, format: "0" }, ...fids.map((f) => ({ titre: nomCourt(f), largeur: 16, format: ENTIER })), { titre: "Total", largeur: 12, format: ENTIER }],
    ans.map((a) => {
      const vals = fids.map((f) => r.v.series.find((s) => s.annee === a && s.funder_id === f)?.n ?? 0);
      return [a, ...vals, vals.reduce((x, y) => x + y, 0)];
    }),
  );

  // Financeurs
  feuille(
    wb,
    "Financeurs",
    [
      { titre: "Financeur", largeur: 28 },
      { titre: "Projets", largeur: 12, format: ENTIER },
      { titre: "Part des projets", largeur: 12, format: "0.0%" },
      { titre: "Participations du périmètre", largeur: 16, format: ENTIER },
      { titre: "Aide reçue (euros)", largeur: 18, format: EUROS },
    ],
    r.v.financeurs.map((x) => [nomCourt(x.cle), x.n_projets, c.n_projets ? x.n_projets / c.n_projets : 0, x.n_participations ?? null, x.aide === null || x.aide === undefined ? null : Math.round(x.aide)]),
  );

  // Dispositifs
  feuille(
    wb,
    "Dispositifs",
    [
      { titre: "Dispositif", largeur: 44 },
      { titre: "Code", largeur: 16 },
      { titre: "Famille", largeur: 36 },
      { titre: "Financeur", largeur: 22 },
      { titre: "Programme", largeur: 24 },
      { titre: "Première année", largeur: 10, format: "0" },
      { titre: "Dernière année", largeur: 10, format: "0" },
      { titre: "Projets", largeur: 10, format: ENTIER },
      { titre: "Participations", largeur: 12, format: ENTIER },
      { titre: "Aide reçue (euros)", largeur: 16, format: EUROS },
    ],
    r.dispositifs.map((d) => [d.libelle, d.code, d.famille, nomCourt(d.financeur), d.programme, d.debut, d.fin, d.n_projets, d.n_participations, d.aide === null ? null : Math.round(d.aide)]),
  );

  // Familles × années
  const lignesF = [...new Set(r.g.cellules.map((x) => x.ligne))];
  const ansF = [...new Set(r.g.cellules.map((x) => x.x))].sort((a, b) => a - b);
  const famille = new Map(r.g.familles.map((p) => [p.cle, p]));
  feuille(
    wb,
    "Familles par année",
    [{ titre: "Famille de dispositifs", largeur: 44 }, { titre: "Financeur", largeur: 20 }, ...ansF.map((a) => ({ titre: String(a), largeur: 7, format: ENTIER })), { titre: "Total", largeur: 9, format: ENTIER }],
    lignesF
      .map((l) => {
        const vals = ansF.map((a) => r.g.cellules.find((x) => x.ligne === l && x.x === a)?.valeur ?? null);
        return [famille.get(l)?.libelle ?? l, famille.get(l)?.groupe ?? "", ...vals, vals.reduce<number>((s, v) => s + (v ?? 0), 0)];
      })
      .sort((a, b) => (b.at(-1) as number) - (a.at(-1) as number)),
  );

  // Thématiques
  feuille(
    wb,
    "Thématiques",
    [
      { titre: "Financeur", largeur: 22 },
      { titre: "Thématique publiée par le financeur", largeur: 80 },
      { titre: "Projets", largeur: 10, format: ENTIER },
    ],
    r.v.thematiques.map((t) => [nomCourt(t.groupe ?? ""), t.libelle, t.n_projets]),
  );

  // Thèmes OpenAlex des projets (D-32)
  feuille(
    wb,
    "Thèmes OpenAlex",
    [
      { titre: "Thème (OpenAlex, traduit en français quand la traduction existe)", largeur: 60 },
      { titre: "Champ", largeur: 40 },
      { titre: "Domaine", largeur: 30 },
      { titre: "Projets", largeur: 10, format: ENTIER },
    ],
    r.v.themes.map((t) => [t.libelle, champFr(t.champ), domaineFr(t.groupe), t.n_projets]),
  );

  // Périmètres institutionnels (vue de base ou détail du périmètre choisi)
  feuille(
    wb,
    "Périmètres",
    [
      { titre: "Périmètre institutionnel", largeur: 56 },
      { titre: "Projets", largeur: 10, format: ENTIER },
    ],
    r.v.noeuds.map((n) => [n.libelle, n.n_projets]),
  );

  // Institutions : détail chiffré par établissement, organisme, faculté ou université associée (demande du porteur du
  // 18/12/2026), lu dans le détail du graphique des périmètres
  const PERIMETRES_BASE = new Set(["GE", "GE,UA", "GE-PERIMETRE-COMPOSANTES", "GE-ETABLISSEMENTS-COMPOSANTES", "GE-ORGANISMES-PARTENAIRES", "UA-UNIVERSITES-ASSOCIEES"]);
  const institutions: [string, string, number][] = [];
  if (r.v.noeudsDetail.length) {
    let parent = "";
    for (const n of r.v.noeudsDetail) {
      if (!n.niveau) parent = n.libelle;
      else institutions.push([parent, n.libelle, n.n_projets]);
    }
  } else {
    const parent = r.v.noeuds.find((n) => PERIMETRES_BASE.has(n.cle))?.libelle ?? "";
    for (const n of r.v.noeuds) if (!PERIMETRES_BASE.has(n.cle)) institutions.push([parent, n.libelle, n.n_projets]);
  }
  feuille(
    wb,
    "Institutions",
    [
      { titre: "Périmètre institutionnel", largeur: 40 },
      { titre: "Établissement, organisme, faculté ou université", largeur: 56 },
      { titre: "Projets", largeur: 10, format: ENTIER },
    ],
    institutions,
  );

  // Laboratoires × financeurs
  const labos = new Map<string, { libelle: string; par: Map<string, number> }>();
  for (const l of r.v.laboratoires) {
    if (!labos.has(l.cle)) labos.set(l.cle, { libelle: l.libelle, par: new Map() });
    labos.get(l.cle)!.par.set(l.groupe ?? "", l.n_projets);
  }
  const fl = [...new Set(r.v.laboratoires.map((l) => l.groupe ?? ""))];
  feuille(
    wb,
    "Laboratoires",
    [{ titre: "Laboratoire", largeur: 40 }, { titre: "Projets, tous financeurs", largeur: 14, format: ENTIER }, ...fl.map((f) => ({ titre: nomCourt(f), largeur: 14, format: ENTIER }))],
    [...labos.values()]
      .map((x) => [x.libelle, [...x.par.values()].reduce((a, b) => a + b, 0), ...fl.map((f) => x.par.get(f) ?? null)])
      .sort((a, b) => (b[1] as number) - (a[1] as number)),
  );

  // Méthodologie
  const m = feuille(
    wb,
    "Méthodologie",
    [
      { titre: "Point de méthode", largeur: 28 },
      { titre: "Règle", largeur: 110 },
    ],
    [
      // Le texte de l'aide commence par son propre intitulé : retiré pour ne pas le répéter (demande du 18/12/2026)
      ...METHODE.map((x) => [x.titre, x.texte.replace(new RegExp(`^${x.titre} : `), "").replace(/^./, (l) => l.toUpperCase())]),
      ["Projets tenus par un nom d'établissement seul", `${projets(r.v.methode.alias_seul)} de la sélection, à valider`],
      ["Projets tenus par l'UVSQ ou l'Université d'Évry seules", `${projets(r.v.methode.ua_seule)} de la sélection`],
      ...r.v.methode.revue.map((x) => [
        `En revue : ${x.motif.replaceAll("_", " ")}`,
        `${entier(x.n_participations)} participation${x.n_participations > 1 ? "s" : ""} (${projets(x.n_projets)}), non comptée${x.n_participations > 1 ? "s" : ""}`,
      ]),
    ],
  );
  m.getColumn(2).alignment = { wrapText: true, vertical: "top" };

  // Sources, puis la section « Financeurs couverts et financements absents » de la page Sources (demande du 18/12/2026)
  const src = feuille(
    wb,
    "Sources",
    [
      { titre: "Source", largeur: 50 },
      { titre: "Producteur", largeur: 34 },
      { titre: "Licence", largeur: 20 },
      { titre: "Adresse", largeur: 60 },
    ],
    SOURCES_RAPPORT.map((s) => [s.nom, s.producteur, s.licence, s.url ? { text: s.url, hyperlink: s.url } : null]),
  );
  const fins = [...couverture.financeurs].sort((a, b) => ORDRE_PRESENCE.indexOf(a.presence) - ORDRE_PRESENCE.indexOf(b.presence));
  const nb = (p: string) => fins.filter((f) => f.presence === p).length;
  const police = { name: "Open Sans", color: { argb: ENCRE } };
  src.addRow([]);
  src.addRow(["Financeurs couverts et financements absents"]).font = { name: "Open Sans", bold: true, size: 13, color: { argb: PRUNE } };
  const intro = src.addRow([
    `L'outil ne couvre pas tous les financements de la recherche. Sur ${fins.length} financeurs recensés, ${nb("complet")} sont couverts entièrement, ${nb("partiel")} en partie et ${nb("absent")} sont absents : leurs projets ne figurent dans aucun chiffre du site. Les montants et les nombres de projets affichés sont donc des minimums pour l'ensemble des financements.`,
  ]);
  src.mergeCells(intro.number, 1, intro.number, 4);
  intro.font = police;
  intro.alignment = { wrapText: true, vertical: "top" };
  intro.height = 48;
  const entete = src.addRow(["Financeur", "Type", "Dans l'outil", "Précision"]);
  entete.font = { bold: true, color: { argb: "FFFFFFFF" }, name: "Open Sans" };
  entete.fill = { type: "pattern", pattern: "solid", fgColor: { argb: PRUNE } };
  for (const f of fins) {
    const l = src.addRow([f.nom, f.type ?? "", PRESENCE[f.presence] ?? f.presence, f.note]);
    l.font = police;
    l.alignment = { wrapText: true, vertical: "top" };
  }
  src.addRow([]);
  src.addRow(["Autres financements absents"]).font = { name: "Open Sans", bold: true, color: { argb: PRUNE } };
  for (const a of couverture.autres) {
    const l = src.addRow([a.libelle, a.note]);
    src.mergeCells(l.number, 2, l.number, 4);
    l.font = police;
    l.alignment = { wrapText: true, vertical: "top" };
  }

  // Les onglets sont créés dans l'ordre des données ; ExcelJS les écrit selon orderNo
  // (propriété présente à l'exécution, absente des types d'ExcelJS)
  for (const f of wb.worksheets as (ExcelJS.Worksheet & { orderNo: number })[]) {
    const rang = ORDRE_ONGLETS.indexOf(f.name);
    f.orderNo = rang < 0 ? ORDRE_ONGLETS.length + f.orderNo : rang;
  }
  return Buffer.from(await wb.xlsx.writeBuffer());
}
