import { test } from "node:test";
import assert from "node:assert/strict";
import { arbre, basculer, chemins, coche, groupesDe, libelleSelection, ordonner, partiel, titreGraphique, trouver, vueGraphique } from "./perimetres.ts";

// Arbre fictif, sur le modèle de config/perimetres_tutelles.yaml
const noeuds = [
  { node_code: "GE-PERIMETRE-COMPOSANTES", scale_code: "GE", label: "Périmètre composantes" },
  { node_code: "GE-ETABLISSEMENTS-COMPOSANTES", scale_code: "GE", label: "Établissements composantes" },
  { node_code: "GE-ORGANISMES-PARTENAIRES", scale_code: "GE", label: "Organismes de recherche partenaires" },
  { node_code: "UA-UNIVERSITES-ASSOCIEES", scale_code: "UA", label: "Universités associées" },
  { node_code: "PE-FAC-SCIENCES", scale_code: "ENT", label: "Faculté des Sciences", parent_code: "GE-PERIMETRE-COMPOSANTES" },
  { node_code: "PE-UNIVERSITE", scale_code: "ENT", label: "Université Paris-Saclay, sans laboratoire", parent_code: "GE-PERIMETRE-COMPOSANTES" },
  { node_code: "ETAB-CENTRALESUPELEC", scale_code: "ENT", label: "CentraleSupélec", parent_code: "GE-ETABLISSEMENTS-COMPOSANTES" },
  { node_code: "ORG-CEA", scale_code: "ENT", label: "CEA", parent_code: "GE-ORGANISMES-PARTENAIRES" },
  { node_code: "ORG-CNRS", scale_code: "ENT", label: "CNRS", parent_code: "GE-ORGANISMES-PARTENAIRES" },
  { node_code: "UA-UVSQ", scale_code: "ENT", label: "UVSQ", parent_code: "UA-UNIVERSITES-ASSOCIEES" },
  { node_code: "LABO-A", scale_code: "LABO", label: "Alpha" },
  { node_code: "LABO-B", scale_code: "LABO", label: "Bêta" },
  { node_code: "LABO-C", scale_code: "LABO", label: "Gamma" },
  { node_code: "LABO-D", scale_code: "LABO", label: "Delta" },
  { node_code: "LABO-E", scale_code: "LABO", label: "Epsilon" },
  { node_code: "LABO-F", scale_code: "LABO", label: "Zêta" },
];
const liens = [
  { labo_code: "LABO-A", parent_code: "GE-PERIMETRE-COMPOSANTES" },
  { labo_code: "LABO-A", parent_code: "PE-FAC-SCIENCES" },
  { labo_code: "LABO-B", parent_code: "GE-PERIMETRE-COMPOSANTES" }, // sans faculté
  { labo_code: "LABO-C", parent_code: "GE-ORGANISMES-PARTENAIRES" },
  { labo_code: "LABO-C", parent_code: "ORG-CEA" },
  { labo_code: "LABO-C", parent_code: "ORG-CNRS" }, // deux organismes
  { labo_code: "LABO-D", parent_code: "GE-ORGANISMES-PARTENAIRES" },
  { labo_code: "LABO-D", parent_code: "ORG-CNRS" },
  { labo_code: "LABO-E", parent_code: "GE-ETABLISSEMENTS-COMPOSANTES" },
  { labo_code: "LABO-E", parent_code: "ETAB-CENTRALESUPELEC" },
  { labo_code: "LABO-F", parent_code: "UA-UNIVERSITES-ASSOCIEES" },
  { labo_code: "LABO-F", parent_code: "UA-UVSQ" },
];
const r = arbre(noeuds, liens);
const ch = chemins(r);

test("arbre : grand établissement puis universités associées, périmètres dans l'ordre de la définition", () => {
  assert.deepEqual(r.map((b) => b.code), ["GE", "UA"]);
  assert.deepEqual(r[0].enfants.map((b) => b.code), ["GE-PERIMETRE-COMPOSANTES", "GE-ETABLISSEMENTS-COMPOSANTES", "GE-ORGANISMES-PARTENAIRES"]);
  // Périmètre composantes : facultés et université, puis laboratoires sans faculté
  assert.deepEqual(r[0].enfants[0].enfants.map((b) => b.code), ["PE-FAC-SCIENCES", "PE-UNIVERSITE", "LABO-B"]);
  assert.deepEqual(trouver(r, "ORG-CNRS")?.enfants.map((b) => b.code), ["LABO-D", "LABO-C"]); // par libellé : Delta, Gamma
  assert.equal(ch.get("LABO-C")?.length, 2);
});

test("cocher un parent coche ses descendants, sur tous leurs chemins", () => {
  const s = basculer(r, new Set(), ["GE", "GE-ORGANISMES-PARTENAIRES", "ORG-CNRS"]);
  assert.deepEqual([...s], ["ORG-CNRS"]);
  assert.ok(coche(s, "LABO-C", ch));
  // Le CEA est partiellement coché : un de ses laboratoires l'est par le CNRS
  assert.ok(!coche(s, "ORG-CEA", ch));
  assert.ok(partiel(s, trouver(r, "GE-ORGANISMES-PARTENAIRES")!, ch));
});

test("décocher un enfant remplace le parent choisi par ses autres enfants", () => {
  let s = new Set(["GE"]);
  s = basculer(r, s, ["GE", "GE-ORGANISMES-PARTENAIRES", "ORG-CNRS", "LABO-D"]);
  assert.deepEqual(ordonner(r, s), ["GE-PERIMETRE-COMPOSANTES", "GE-ETABLISSEMENTS-COMPOSANTES", "ORG-CEA", "LABO-C"]);
  assert.ok(!coche(s, "LABO-D", ch));
  assert.ok(coche(s, "LABO-C", ch));
});

test("décocher un laboratoire coché par un autre chemin le retire partout", () => {
  let s = new Set(["ORG-CNRS"]);
  s = basculer(r, s, ["GE", "GE-ORGANISMES-PARTENAIRES", "ORG-CEA", "LABO-C"]);
  assert.ok(!coche(s, "LABO-C", ch));
  assert.deepEqual([...s], ["LABO-D"]);
});

test("vue du graphique", () => {
  assert.deepEqual(vueGraphique(["GE"], noeuds, liens), { type: "base" });
  assert.deepEqual(vueGraphique(["GE", "UA"], noeuds, liens), { type: "base" });
  assert.deepEqual(vueGraphique(["ORG-CEA", "LABO-D"], noeuds, liens), { type: "groupe", groupe: "GE-ORGANISMES-PARTENAIRES" });
  assert.deepEqual(vueGraphique(["GE-PERIMETRE-COMPOSANTES"], noeuds, liens), { type: "groupe", groupe: "GE-PERIMETRE-COMPOSANTES" });
  assert.deepEqual(vueGraphique(["LABO-A", "LABO-E"], noeuds, liens), { type: "groupes" });
  assert.deepEqual(groupesDe("LABO-F", noeuds, liens), ["UA-UNIVERSITES-ASSOCIEES"]);
  assert.equal(titreGraphique({ type: "base" }), "Projets par périmètres institutionnels Paris-Saclay");
});

test("libellé de la sélection", () => {
  const lib = (c: string) => noeuds.find((n) => n.node_code === c)?.label;
  assert.equal(libelleSelection(["GE"], lib), "grand établissement");
  assert.equal(libelleSelection(["GE", "UA"], lib), "grand établissement et universités partenaires");
  assert.equal(libelleSelection(["ORG-CEA", "LABO-D"], lib), "CEA, Delta");
});
