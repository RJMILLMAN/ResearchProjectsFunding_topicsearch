"""Libellés des dispositifs (D-29, 15/12/2026) : remplacer les codes bruts des sources par des libellés lisibles.

Le référentiel funding_instruments.csv garde le code brut comme libellé : c'est sur lui que les connecteurs
résolvent les dispositifs (instruments.resolve_code). Les libellés lisibles sont tenus à part, dans
config/referentiels/libelles_dispositifs.csv, et appliqués seulement au script SQL qui charge la base
(rpf referentiel dispositifs). Trois méthodes, par ordre de priorité :

1. table_sourcee : libellés relevés dans des documents de l'ANR, cités ligne à ligne
   (config/referentiels/libelles_dispositifs_sources.yaml) ;
2. s61 : lexique des actions France 2030 de l'ANR (S61, data.anr.fr), pour les codes d'action PIA ;
3. regle_aapg : « Appel à projets générique 2022 » pour le code AAPG2022, et ainsi de suite.

Aucun libellé sans source. Statut auto_v1_a_valider_v2 : appliqué en V1, à valider par le porteur en V2.
"""
from __future__ import annotations

import csv
import io
import re
from pathlib import Path

import yaml

from rpf.config import CONFIG_DIR

LIBELLES = CONFIG_DIR / "referentiels" / "libelles_dispositifs.csv"
SOURCES = CONFIG_DIR / "referentiels" / "libelles_dispositifs_sources.yaml"
FIELDS = ("instrument_id", "code", "libelle", "methode", "source", "statut")
STATUT = "auto_v1_a_valider_v2"
S61_DATASET = "ods_france2030-actions"
_AAPG = re.compile(r"^DGDS/AAPG(\d{4})$")


def regle_aapg(seed: list[dict]) -> list[dict]:
    out = []
    for r in seed:
        m = _AAPG.match(r["code"])
        if r["funder_id"] == "ANR" and m:
            out.append(_ligne(r, f"Appel à projets générique {m[1]}", "regle_aapg", "S09 (code AAPG et année)"))
    return out


def table_sourcee(seed: list[dict], path: Path = SOURCES) -> list[dict]:
    by_id = {r["instrument_id"]: r for r in seed}
    out = []
    for e in yaml.safe_load(path.read_text(encoding="utf-8"))["libelles"]:
        r = by_id.get(e["instrument_id"])
        if r is None:
            raise ValueError(f"{e['instrument_id']} : absent du référentiel des dispositifs")
        if not str(e.get("source", "")).startswith("http"):
            raise ValueError(f"{e['instrument_id']} : libellé sans source")
        out.append(_ligne(r, e["libelle"], "table_sourcee", e["source"]))
    return out


def _colonne(header: list[str], motif: str, sauf: str | None = None) -> str | None:
    for h in header:
        if re.search(motif, h, re.I) and not (sauf and re.search(sauf, h, re.I)):
            return h
    return None


def from_s61(text: str, seed: list[dict]) -> tuple[list[dict], dict]:
    """Lexique S61 (export CSV « ; » de data.anr.fr) : code d'action -> nom. Colonnes reconnues par leur nom, sans
    supposer l'ordre ; une colonne introuvable arrête le traitement avec la liste des colonnes lues.
    Rapprochement exact, à la casse près, avec les codes d'action PIA du référentiel (S10)."""
    rows = list(csv.DictReader(io.StringIO(text.lstrip("﻿")), delimiter=";"))
    header = list(rows[0].keys()) if rows else []
    # Colonnes relevées le 15/12/2026 : cd_action_historique, action_nom, type_d_action, action_nom_long
    col_code = _colonne(header, r"^cd_|code")
    col_nom = _colonne(header, r"nom|libell|intitul|titre", sauf=r"long")
    if not col_code or not col_nom:
        raise ValueError(f"S61 : colonnes code et nom introuvables parmi {header}")
    noms = {}
    for row in rows:
        code, nom = (row.get(col_code) or "").strip(), (row.get(col_nom) or "").strip()
        if code and nom:
            noms.setdefault(code.upper(), nom)
    pia = [r for r in seed if r["parent_id"] == "ANR:PIA"]
    out = [_ligne(r, f"{noms[r['label'].upper()]} ({r['label']})", "s61", "S61")
           for r in pia if r["label"].upper() in noms]
    col_long = _colonne(header, r"nom.*long|long.*nom")
    exemples = [(row.get(col_code), row.get(col_nom), row.get(col_long) if col_long else None) for row in rows[:8]]
    stats = {"actions_s61": len(noms), "codes_pia": len(pia), "codes_rapproches": len(out),
             "colonnes": [col_code, col_nom], "exemples (code, nom, nom long)": exemples}
    return out, stats


def _ligne(r: dict, libelle: str, methode: str, source: str) -> dict:
    return {"instrument_id": r["instrument_id"], "code": r["code"], "libelle": libelle, "methode": methode,
            "source": source, "statut": STATUT}


def build(seed: list[dict], s61_text: str | None = None, existing: dict[str, dict] | None = None) -> list[dict]:
    """Table complète. Sans S61 (réseau indisponible), les lignes s61 déjà versionnées sont gardées."""
    merged: dict[str, dict] = {}
    for r in regle_aapg(seed):
        merged[r["instrument_id"]] = r
    if s61_text is not None:
        for r in from_s61(s61_text, seed)[0]:
            merged[r["instrument_id"]] = r
    else:
        for r in (existing or {}).values():
            if r["methode"] == "s61":
                merged[r["instrument_id"]] = r
    for r in table_sourcee(seed):
        merged[r["instrument_id"]] = r
    return sorted(merged.values(), key=lambda r: r["instrument_id"])


def write(rows: list[dict], path: Path = LIBELLES) -> None:
    with path.open("w", encoding="utf-8", newline="") as f:
        w = csv.DictWriter(f, fieldnames=FIELDS, lineterminator="\n")
        w.writeheader()
        w.writerows(rows)


def load(path: Path = LIBELLES) -> dict[str, dict]:
    if not path.exists():
        return {}
    with path.open(encoding="utf-8") as f:
        return {r["instrument_id"]: r for r in csv.DictReader(f)}


def apply(seed: list[dict], libelles: dict[str, dict]) -> list[dict]:
    """Copie du référentiel avec les libellés lisibles, pour le seul script SQL (le code brut reste dans code)."""
    return [{**r, "label": libelles[r["instrument_id"]]["libelle"]} if r["instrument_id"] in libelles else r
            for r in seed]
