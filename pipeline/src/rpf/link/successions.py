"""Successions de structures du RNSR (D-31, 15/12/2026) : rattacher les participations des laboratoires fermés.

Le référentiel du périmètre ne connaît que les structures actuelles. Une participation publiée avec le RNSR d'une
structure fermée (par exemple le LPN, 198419310N, intégré à C2N, 201622200R, en 2017) n'était rattachée à rien.
Le répertoire RNSR (S48, jeu fr-esr-repertoire-national-structures-recherche) publie pour chaque structure fermée son
successeur, le type et l'année de succession. La table nationale de ces successions est versionnée dans
config/referentiels/successions_rnsr.csv (rpf referentiel successions --telecharger, dans GitHub Actions) ; la chaîne
complète (A puis B puis C) est calculée ici. Le rattachement reste par identifiant exact : méthode rnsr_successeur,
confiance 0,95, comptée à part dans le rapport de couverture.
"""
from __future__ import annotations

import csv
import io
from pathlib import Path

from rpf.config import CONFIG_DIR

SUCCESSIONS = CONFIG_DIR / "referentiels" / "successions_rnsr.csv"
FIELDS = ("rnsr", "successeur", "type_de_succession", "annee_de_succession")
EXPORT_URL = ("https://data.enseignementsup-recherche.gouv.fr/api/explore/v2.1/catalog/datasets/"
              "fr-esr-repertoire-national-structures-recherche/exports/csv?delimiter=%3B")
_COLS = {"rnsr": ("numero_national_de_structure", "Numéro national de structure"),
         "successeur": ("numero_de_structure_successeur", "Numéro de structure successeur"),
         "type_de_succession": ("type_de_succession", "Type de succession"),
         "annee_de_succession": ("annee_de_succession", "Année de succession")}
MAX_HOPS = 10


def from_export(text: str) -> list[dict]:
    """Lignes du répertoire qui ont un successeur. Colonnes reconnues sous leur nom technique ou leur libellé."""
    rows = list(csv.DictReader(io.StringIO(text.lstrip("﻿")), delimiter=";"))
    header = set(rows[0].keys()) if rows else set()
    cols = {}
    for k, names in _COLS.items():
        found = next((n for n in names if n in header), None)
        if found is None:
            raise ValueError(f"RNSR : colonne {k} introuvable parmi {sorted(header)}")
        cols[k] = found
    out = []
    for r in rows:
        rnsr, succ = (r[cols["rnsr"]] or "").strip().upper(), (r[cols["successeur"]] or "").strip().upper()
        if rnsr and succ and succ != rnsr:
            out.append({"rnsr": rnsr, "successeur": succ,
                        "type_de_succession": (r[cols["type_de_succession"]] or "").strip(),
                        "annee_de_succession": (r[cols["annee_de_succession"]] or "").strip()})
    return sorted(out, key=lambda r: r["rnsr"])


def write(rows: list[dict], path: Path = SUCCESSIONS) -> None:
    with path.open("w", encoding="utf-8", newline="") as f:
        w = csv.DictWriter(f, fieldnames=FIELDS, lineterminator="\n")
        w.writeheader()
        w.writerows(rows)


def load(path: Path = SUCCESSIONS) -> list[dict]:
    if not path.exists():
        return []
    with path.open(encoding="utf-8") as f:
        return list(csv.DictReader(f))


def successeur_unique(valeur: str) -> str | None:
    """Le RNSR publie plusieurs successeurs séparés par « ; » (éclatement, successions successives) : on ne suit une
    succession que si elle désigne un seul successeur distinct. Sinon, aucun rattachement (jamais au plus probable)."""
    distincts = {v.strip().upper() for v in (valeur or "").split(";") if v.strip()}
    return distincts.pop() if len(distincts) == 1 else None


def ambigues(rows: list[dict]) -> list[dict]:
    return [r for r in rows if successeur_unique(r["successeur"]) is None]


def descendants(rows: list[dict]) -> list[tuple[str, str, int]]:
    """(structure fermée, descendant, distance) pour toute la chaîne des successeurs ; une boucle arrête la chaîne ;
    une structure à plusieurs successeurs arrête aussi la chaîne."""
    succ = {r["rnsr"]: u for r in rows if (u := successeur_unique(r["successeur"]))}
    out = []
    for start in sorted(succ):
        seen, cur, hop = {start}, succ[start], 1
        while cur and cur not in seen and hop <= MAX_HOPS:
            out.append((start, cur, hop))
            seen.add(cur)
            cur, hop = succ.get(cur), hop + 1
    return out
