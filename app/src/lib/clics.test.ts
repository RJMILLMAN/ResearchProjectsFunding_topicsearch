import { test } from "node:test";
import assert from "node:assert/strict";
import { libelleThematique } from "./filtres.ts";

test("libellé d'une thématique publiée : code et intitulé, sans période ni astérisque", () => {
  assert.equal(libelleThematique("CE30 : 2015 - 2026 - Physique de la matière condensée*"), "CE30 · Physique de la matière condensée");
  assert.equal(libelleThematique("Health"), "Health");
});
