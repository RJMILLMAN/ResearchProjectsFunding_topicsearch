// Export Excel de la sélection : un onglet par facette des données, plus Rapport, Méthodologie et Sources.
// En-têtes à la charte (prune, texte blanc), première ligne figée, filtres automatiques, formats français.
import ExcelJS from "exceljs";
import { CHARTE, hex } from "@/charte";
import { nomCourt } from "./couleurs";
import { champFr, domaineFr } from "./openalex";
import { METHODE, SOURCES_RAPPORT, type Rapport } from "./rapport";

const PRUNE = `FF${hex(CHARTE.couleurs.primaire)}`;
const ENCRE = "FF313E48";
const ENTIER = "#,##0";
const EUROS = '#,##0" €"';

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

export async function classeur(r: Rapport, origine: string): Promise<Buffer> {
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
    ["dont reprise de scanR (projets PIA, D-33)", c.aide_a_defaut === null ? 0 : Math.round(c.aide_a_defaut), EUROS],
    ["Participations dont l'aide est connue", c.n_part_aide, ENTIER],
    ["Dispositifs", c.n_dispositifs, ENTIER],
    ["Financeurs", c.n_financeurs, ENTIER],
  ];
  for (const [l, v, fmt] of cles) {
    const row = ws.addRow([l, v]);
    row.getCell(2).numFmt = fmt;
    row.getCell(2).alignment = { horizontal: "left" };
  }
  if (r.v.centres) ws.addRow(["Centres des organismes du site (à part, D-27)", `${r.v.centres} projets de plus`]);
  ws.addRow([]);
  ws.addRow(["Onglets : Projets, Années, Financeurs, Dispositifs, Familles par année, Thématiques, Thèmes OpenAlex, Ensembles, Laboratoires, Méthodologie, Sources."]).font = {
    italic: true,
    color: { argb: "FF656E76" },
  };
  ws.getColumn(2).alignment = { wrapText: true, vertical: "top" };

  // Projets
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
      { titre: "Aide reçue par le périmètre (euros)", largeur: 18, format: EUROS },
    ],
    r.projets.map((p) => [
      { text: p.project_id, hyperlink: `${origine}/projets/${encodeURIComponent(p.project_id)}` },
      p.acronym,
      p.title,
      nomCourt(p.funder_id),
      p.dispositif,
      p.dispositif_code,
      p.instrument_detail,
      p.call_year,
      p.roles,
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

  // Ensembles du périmètre
  feuille(
    wb,
    "Ensembles",
    [
      { titre: "Échelle", largeur: 34 },
      { titre: "Ensemble du périmètre", largeur: 50 },
      { titre: "Projets", largeur: 10, format: ENTIER },
    ],
    r.v.noeuds.map((n) => [n.groupe ?? "", n.libelle, n.n_projets]),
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
      ...METHODE.map((x) => [x.titre, x.texte]),
      ["Projets tenus par un nom d'établissement seul (D-26)", `${r.v.methode.alias_seul} projets de la sélection, à valider`],
      ["Projets tenus par l'UVSQ ou l'Université d'Évry seules (D-25)", `${r.v.methode.ua_seule} projets de la sélection`],
      ...r.v.methode.revue.map((x) => [`En revue : ${x.motif.replaceAll("_", " ")}`, `${x.n_participations} participations (${x.n_projets} projets), non comptées`]),
    ],
  );
  m.getColumn(2).alignment = { wrapText: true, vertical: "top" };

  // Sources
  feuille(
    wb,
    "Sources",
    [
      { titre: "Identifiant", largeur: 10 },
      { titre: "Source", largeur: 50 },
      { titre: "Producteur", largeur: 34 },
      { titre: "Licence", largeur: 20 },
      { titre: "Adresse", largeur: 60 },
      { titre: "Rôle dans l'outil", largeur: 50 },
    ],
    SOURCES_RAPPORT.map((s) => [s.id, s.nom, s.producteur, s.licence, s.url ? { text: s.url, hyperlink: s.url } : null, s.role]),
  );

  return Buffer.from(await wb.xlsx.writeBuffer());
}
