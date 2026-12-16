// Demande du porteur du 16/12/2026 : aucun code de décision (D-xx) ni de source (Sxx) dans les textes du site, de
// l'Excel et du PowerPoint, incompris des décideurs. Les commentaires du code gardent leurs références.
import { test } from "node:test";
import assert from "node:assert/strict";
import { readdirSync, readFileSync, statSync } from "node:fs";
import { join } from "node:path";

const CODE = /\b(?:S\d{2}|D-\d{2})\b/;

function fichiers(dossier: string): string[] {
  return readdirSync(dossier).flatMap((n) => {
    const p = join(dossier, n);
    if (statSync(p).isDirectory()) return fichiers(p);
    return /\.(ts|tsx)$/.test(n) && !/\.test\.ts$/.test(n) ? [p] : [];
  });
}

test("aucun code D-xx ni Sxx hors commentaires dans le code de l'application", () => {
  const trouves: string[] = [];
  for (const f of fichiers(join(import.meta.dirname, ".."))) {
    readFileSync(f, "utf-8")
      .split("\n")
      .forEach((ligne, i) => {
        if (/^\s*(\/\/|\*|\/\*|\{\/\*)/.test(ligne)) return;
        const code = ligne.split(" // ")[0];
        if (CODE.test(code)) trouves.push(`${f}:${i + 1}: ${code.trim().slice(0, 100)}`);
      });
  }
  assert.deepEqual(trouves, []);
});
