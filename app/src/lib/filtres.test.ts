// Tests de la barre de filtres : node --test src/lib/ (npm test)
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { lireFiltres, versQuery, avec, niveauEnsembles, DEFAUTS, PARAMETRES, type Options } from "./filtres.ts";

const options: Options = {
  perimetres: new Set(["GE", "PE", "ETAB-CENTRALESUPELEC", "LABO-201622200R", "LABO-200611689J"]),
  financeurs: new Set(["ANR", "EC", "IDF"]),
  dispositifs: new Set(["ANR:PIA", "EC:HE", "ANR:DGDS/AAPG2020"]),
  types: new Set(["PRC", "JCJC"]),
};

test("adresse vide : valeurs par défaut, rien d'ignoré", () => {
  const { filtres, ignores } = lireFiltres({}, options);
  assert.deepEqual(filtres, DEFAUTS);
  assert.deepEqual(ignores, []);
  assert.equal(versQuery(filtres), "");
});

test("aller-retour : lire puis écrire redonne la même adresse", () => {
  const q = "?perimetre=ETAB-CENTRALESUPELEC&debut=2018&fin=2024&financeur=ANR%2CEC&dispositif=ANR%3APIA&type=PRC&role=coordinateur&q=climat";
  const brut = Object.fromEntries(new URLSearchParams(q));
  const { filtres, ignores } = lireFiltres(brut, options);
  assert.deepEqual(ignores, []);
  assert.deepEqual(filtres.financeur, ["ANR", "EC"]);
  assert.equal(versQuery(filtres), q);
});

test("valeurs inconnues ignorées et signalées, jamais rapprochées", () => {
  const { filtres, ignores } = lireFiltres(
    { perimetre: "ETAB-CENTRALE", financeur: "ANR,anr", role: "porteur", debut: "1999", fin: "20x4", type: "prc" },
    options,
  );
  assert.deepEqual(filtres.perimetre, ["GE"]);
  assert.deepEqual(filtres.financeur, ["ANR"]);
  assert.deepEqual(filtres.role, []);
  assert.deepEqual(filtres.type, []);
  assert.equal(filtres.debut, 2010);
  assert.equal(filtres.fin, null);
  assert.equal(ignores.length, 6);
});

test("période inversée : la fin est ignorée", () => {
  const { filtres, ignores } = lireFiltres({ debut: "2024", fin: "2018" }, options);
  assert.equal(filtres.debut, 2024);
  assert.equal(filtres.fin, null);
  assert.equal(ignores.length, 1);
});

test("paramètres répétés et doublons", () => {
  const { filtres } = lireFiltres({ financeur: ["ANR", "EC", "ANR"], role: ["partenaire", ""] }, options);
  assert.deepEqual(filtres.financeur, ["ANR", "EC"]);
  assert.deepEqual(filtres.role, ["partenaire"]);
});

test("changer un filtre revient à la première page", () => {
  const { filtres } = lireFiltres({ page: "3", financeur: "ANR" }, options);
  assert.equal(filtres.page, 3);
  assert.equal(versQuery(filtres, false), "?financeur=ANR&page=3");
  assert.equal(avec(filtres, { financeur: ["EC"] }), "?financeur=EC");
});

test("la grammaire des questions n'utilise que des paramètres de la barre", () => {
  const data = JSON.parse(readFileSync(new URL("../../data/referentiels.json", import.meta.url), "utf-8"));
  const connus = new Set<string>([...PARAMETRES, "requete"]);
  for (const t of data.questions.trous) assert.ok(connus.has(t.parametre), t.parametre);
  for (const e of data.questions.exemples) for (const k of Object.keys(e.parametres)) assert.ok(connus.has(k), k);
});

test("plusieurs laboratoires dans le périmètre", () => {
  const { filtres, ignores } = lireFiltres({ perimetre: "LABO-201622200R,LABO-200611689J,LABO-X" }, options);
  assert.deepEqual(filtres.perimetre, ["LABO-201622200R", "LABO-200611689J"]);
  assert.equal(ignores.length, 1);
  assert.equal(versQuery(filtres), "?perimetre=LABO-201622200R%2CLABO-200611689J");
});

test("requête thématique versionnée (M3.7) : code connu gardé, confiance seulement avec une requête", () => {
  const o: Options = { ...options, requetes: new Set(["handicap"]) };
  let r = lireFiltres({ requete: "handicap", confiance: "haute", debut: "2022", fin: "2026" }, o);
  assert.deepEqual(r.ignores, []);
  assert.equal(r.filtres.requete, "handicap");
  assert.equal(r.filtres.confiance, "haute");
  assert.equal(versQuery(r.filtres), "?debut=2022&fin=2026&requete=handicap&confiance=haute");
  r = lireFiltres({ requete: "climat", confiance: "haute" }, o);
  assert.equal(r.filtres.requete, "");
  assert.equal(r.filtres.confiance, "");
  assert.deepEqual(r.ignores, ["requête « climat »", "confiance « haute »"]);
  r = lireFiltres({ requete: "handicap", confiance: "moyenne" }, o);
  assert.deepEqual(r.ignores, ["confiance « moyenne »"]);
  // Sans liste de requêtes admises, aucune n'est retenue
  assert.equal(lireFiltres({ requete: "handicap" }, options).filtres.requete, "");
});

test("filtres posés par un clic sur un graphique : thématique, thème et champ OpenAlex", () => {
  let r = lireFiltres({ thematique: "CE30 : 2015 - 2026 - Physique de la matière condensée*", theme: "T10451", champ: "Physics and Astronomy" }, options);
  assert.deepEqual(r.ignores, []);
  assert.equal(r.filtres.theme, "T10451");
  const q = versQuery(r.filtres);
  assert.equal(lireFiltres(Object.fromEntries(new URLSearchParams(q)), options).filtres.thematique, r.filtres.thematique);
  r = lireFiltres({ theme: "10451", champ: "<script>" }, options);
  assert.equal(r.filtres.theme, "");
  assert.equal(r.filtres.champ, "");
  assert.deepEqual(r.ignores, ["thème « 10451 »", "champ « <script> »"]);
});

test("niveau du graphique des ensembles : grand établissement, facultés ou établissements-composantes", () => {
  const f = (perimetre: string[]) => ({ ...DEFAUTS, perimetre });
  assert.equal(niveauEnsembles(f(["GE"])), "GE");
  assert.equal(niveauEnsembles(f(["PE"])), "PE");
  assert.equal(niveauEnsembles(f(["PE-FAC-SCIENCES"])), "PE");
  assert.equal(niveauEnsembles(f(["GE-COMPOSANTES-PE"])), "PE");
  assert.equal(niveauEnsembles(f(["ETAB-CENTRALESUPELEC"])), "ETAB");
  assert.equal(niveauEnsembles(f(["LABO-201622200R"])), "GE");
  assert.equal(niveauEnsembles(f(["PE", "ETAB"])), "GE");
});
