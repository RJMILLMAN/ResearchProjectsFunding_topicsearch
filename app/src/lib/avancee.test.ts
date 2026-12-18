import { test } from "node:test";
import assert from "node:assert/strict";
import { expression, libelleAvancee, lignesDeRequete, memeLignes, motif, termes, valider } from "./avancee.ts";

test("termes : variantes OR / OU, expressions, astérisque", () => {
  assert.deepEqual(termes('Pottery OR Ceramics'), [
    { texte: "pottery", prefixe: false },
    { texte: "ceramics", prefixe: false },
  ]);
  assert.deepEqual(termes('"Central America" OU Mesoamerica*'), [
    { texte: "central america", prefixe: false },
    { texte: "mesoamerica", prefixe: true },
  ]);
  // Plusieurs mots sans guillemets : une expression
  assert.deepEqual(termes("situation de handicap"), [{ texte: "situation de handicap", prefixe: false }]);
});

test("motif : mot entier, caractères spéciaux échappés", () => {
  assert.equal(motif(termes("TDAH OR c++")), "(?<![[:alnum:]_])(?:tdah|c\\+\\+)(?![[:alnum:]_])");
  assert.equal(motif(termes("handicap*")), "(?<![[:alnum:]_])(?:handicap[[:alnum:]_]*)(?![[:alnum:]_])");
});

test("expression : lecture de gauche à droite, motifs en paramètre", () => {
  const { sql, motifs } = expression([
    { o: "ET", c: "titre", t: "a" },
    { o: "OU", c: "resume", t: "b" },
    { o: "SAUF", c: "tous", t: "c" },
  ]);
  assert.equal(motifs.length, 3);
  assert.equal(
    sql,
    "(((coalesce(t, '') ~ ($1::text[])[1]) or (coalesce(r, '') ~ ($1::text[])[2])) and not " +
      "(coalesce(t, '') ~ ($1::text[])[3] or coalesce(k, '') ~ ($1::text[])[3] or coalesce(r, '') ~ ($1::text[])[3]))",
  );
  // Aucun terme saisi n'entre dans le texte SQL
  assert.ok(!expression([{ o: "ET", c: "tous", t: "'; drop table x; --" }]).sql.includes("drop"));
});

test("valider : champs et opérateurs connus, lignes vides ignorées", () => {
  assert.deepEqual(valider([{ o: "", c: "titre", t: "x" }, { o: "OU", c: "resume", t: "  " }]).lignes, [{ o: "ET", c: "titre", t: "x" }]);
  assert.match(valider([{ o: "ET", c: "corps", t: "x" }]).erreur ?? "", /champ/);
  assert.match(valider([{ o: "ET", c: "titre", t: "x" }, { o: "XOR", c: "titre", t: "y" }]).erreur ?? "", /opérateur/);
  assert.equal(valider("x").erreur, "format inconnu");
});

test("requête versionnée : titre et mots-clés, puis résumé, reliés par OU", () => {
  const blocs = [{ libelle: "Bloc", termes_titre: ["handicap", "inclusive education"], termes_resume: ["people with disabilities"] }];
  const l = lignesDeRequete(blocs);
  assert.deepEqual(
    l.map(({ o, c, t }) => ({ o, c, t })),
    [
      { o: "ET", c: "titre_mots", t: 'handicap OR "inclusive education"' },
      { o: "OU", c: "resume", t: '"people with disabilities"' },
    ],
  );
  assert.equal(lignesDeRequete(blocs, true).length, 1);
  assert.ok(memeLignes(l, l.map((x) => ({ ...x, libelle: undefined }))));
  assert.match(libelleAvancee(l), /^recherche avancée \(titre ou mots-clés : handicap/);
});
