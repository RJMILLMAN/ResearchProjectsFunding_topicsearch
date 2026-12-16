// Requêtes versionnées (M3.7) : fichier généré par scripts/render_requetes_app.py
import { test } from "node:test";
import assert from "node:assert/strict";
import { REQUETES, libelleRequete, requete } from "./thematiques.ts";

test("la requête handicap est chargée avec ses sept blocs", () => {
  const h = REQUETES.find((r) => r.code === "handicap");
  assert.ok(h);
  assert.equal(h.blocs.length, 7);
  assert.match(h.empreinte, /^[0-9a-f]{64}$/);
  assert.equal(requete("inconnue"), undefined);
});

test("libellé de la requête appliquée", () => {
  assert.equal(libelleRequete("handicap", "haute"), "Recherche liée au handicap (requête versionnée, confiance haute)");
  assert.equal(libelleRequete("handicap", ""), "Recherche liée au handicap (requête versionnée, toutes confiances)");
  assert.equal(libelleRequete("", ""), null);
});
