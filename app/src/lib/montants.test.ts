import { test } from "node:test";
import assert from "node:assert/strict";
import { milliers, montant } from "./montants.ts";

const n = (s: string) => s.replace(/[\u202f\u00a0]/g, " ");

test("montant : zéro, euros sous 0,5 M€, millions au-delà, absent", () => {
  assert.equal(n(montant(0)), "0 €");
  assert.equal(n(montant(49957)), "49 957 €");
  assert.equal(n(montant(499999.6)), "500 000 €");
  assert.equal(n(montant(500000)), "0,5 M€");
  assert.equal(n(montant(14299342)), "14,3 M€");
  assert.equal(n(montant(2000000, { decimaleFixe: true })), "2,0 M€");
  assert.equal(montant(null), "non publiée");
  assert.equal(montant(undefined, { absent: "non publié" }), "non publié");
});

test("milliers d'euros", () => {
  assert.equal(n(milliers(2093468)), "2 093 k€");
  assert.equal(n(milliers(49957)), "50 k€");
  assert.equal(n(milliers(0)), "0 k€");
  assert.equal(milliers(null), "non publiée");
});
