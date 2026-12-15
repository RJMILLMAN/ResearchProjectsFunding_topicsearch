"""Données de l'application (M3, itération 1) : extraits publics des référentiels versionnés, au format JSON.

Sorties : app/data/referentiels.json. Lit seulement des fichiers publics du dépôt (catalogue des sources, financeurs,
dispositifs, grammaire des questions) : aucune donnée privée (S56, S57) ni nominative.
Le test pipeline/tests/test_app_data.py vérifie que le fichier versionné est à jour.

Usage : python scripts/build_app_data.py [--verifier]
"""
from __future__ import annotations

import csv
import json
import sys
from pathlib import Path

import yaml

ROOT = Path(__file__).resolve().parents[1]
OUT = ROOT / "app" / "data" / "referentiels.json"
PROGRAMMES = ["ANR:DGDS", "ANR:PIA", "EC:H2020", "EC:HE"]
# Sources utilisées par le lot 1, y compris les compléments décidés (D-19 : S60, D-22 : S27, D-29 : S61)
COMPLEMENTS = {"S60": "Complément de S09 (D-19)", "S27": "Complément de S28 à S31 (D-22)",
               "S61": "Libellés des dispositifs PIA, complément de S10 (D-29)"}
PRIVATE = {"S56", "S57"}  # tables internes du périmètre, non diffusées



def sources() -> list[dict]:
    rows = yaml.safe_load((ROOT / "config" / "sources.yaml").read_text(encoding="utf-8"))["sources"]
    keep = [s for s in rows if (s["lot"] == "lot-1" or s["id"] in COMPLEMENTS) and s["id"] not in PRIVATE]
    return [{"id": s["id"], "nom": s["nom"], "producteur": s["producteur"], "licence": s["licence"],
             "url": s["url"], "role": COMPLEMENTS.get(s["id"], "Source du lot 1")} for s in keep]


def dispositifs() -> list[dict]:
    with (ROOT / "config" / "referentiels" / "funding_instruments.csv").open(encoding="utf-8") as f:
        rows = list(csv.DictReader(f))
    by_id = {r["instrument_id"]: r for r in rows}

    def top(r: dict) -> str | None:
        while r and r["parent_id"]:
            if r["parent_id"] in PROGRAMMES:
                return r["parent_id"]
            r = by_id.get(r["parent_id"])
        return None

    out = []
    for pid in PROGRAMMES:
        root = by_id[pid]
        children = sorted(
            ({"code": r["code"].split("/", 1)[-1], "libelle": r["label"],
              "projets": int(r["n_projets"]) if r["n_projets"] else None,
              "debut": int(r["premiere_annee"]) if r["premiere_annee"] else None,
              "fin": int(r["derniere_annee"]) if r["derniere_annee"] else None,
              "niveau": "partie" if r["parent_id"] == pid else "type d'action"}
             for r in rows if top(r) == pid),
            key=lambda c: (-(c["projets"] or 0), c["code"]))
        out.append({"id": pid, "libelle": root["label"], "programme": root["programme"], "dispositifs": children})
    return out


def financeurs() -> list[dict]:
    data = yaml.safe_load((ROOT / "config" / "financeurs.yaml").read_text(encoding="utf-8"))
    rows = data["financeurs"] if isinstance(data, dict) else data
    return [{"code": f["code"], "nom": f["financeur"], "type": f.get("type")}
            for f in rows if f["code"] == f["financeur_canonique"]]



def questions() -> dict:
    """Grammaire de l'encart « Poser une question » (config/questions.yaml), sans les commentaires."""
    data = yaml.safe_load((ROOT / "config" / "questions.yaml").read_text(encoding="utf-8"))
    return {"version": data["version"], "intentions": data["intentions"],
            "trous": [{"parametre": t["parametre"], "libelle": t["libelle"]} for t in data["trous"]],
            "exemples": data["exemples"]}


def build() -> dict:
    return {"sources": sources(), "dispositifs": dispositifs(), "financeurs": financeurs(), "questions": questions()}


def main() -> None:
    text = json.dumps(build(), ensure_ascii=False, indent=1) + "\n"
    if "--verifier" in sys.argv:
        if not OUT.exists() or OUT.read_text(encoding="utf-8") != text:
            raise SystemExit("app/data/referentiels.json n'est pas à jour : python scripts/build_app_data.py")
        print("app/data/referentiels.json à jour")
        return
    OUT.parent.mkdir(parents=True, exist_ok=True)
    OUT.write_text(text, encoding="utf-8")
    print(f"{OUT.relative_to(ROOT)} écrit")


if __name__ == "__main__":
    main()
