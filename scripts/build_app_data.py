"""Données de l'application (M3, itération 1) : extraits publics des référentiels versionnés, au format JSON.

Sorties : app/data/referentiels.json. Lit seulement des fichiers publics du dépôt (catalogue des sources, financeurs,
dispositifs, grammaire des questions) : aucune donnée privée (S56, S57) ni nominative.
Le test pipeline/tests/test_app_data.py vérifie que le fichier versionné est à jour.

Usage : python scripts/build_app_data.py [--verifier]
"""
from __future__ import annotations

import csv
import json
import re
import sys
from pathlib import Path

import yaml

ROOT = Path(__file__).resolve().parents[1]
OUT = ROOT / "app" / "data" / "referentiels.json"
PROGRAMMES = ["ANR:DGDS", "ANR:PIA", "EC:H2020", "EC:HE"]
# Sources utilisées par le lot 1, y compris les compléments décidés (D-19 : S60, D-22 : S27, D-29 : S61)
# Rôles affichés sur le site en langage courant, sans code de source ni de décision (demande du porteur, 16/12/2026)
COMPLEMENTS = {"S60": "Complément des projets de l'ANR : instrument, laboratoires et tutelles des partenaires",
               "S27": "Complément des projets européens : descriptions et thématiques",
               "S61": "Libellés des actions de France 2030 opérées par l'ANR"}
ROLE_DEFAUT = "Projets et participations"
# Nom court affiché à la place de l'identifiant de source (fiche projet) ; à défaut, le nom avant « : »
COURTS = {"S09": "ANR", "S10": "ANR (France 2030)", "S60": "ANR (data.anr.fr)", "S28": "PCRI Horizon Europe",
          "S29": "PCRI Horizon 2020", "S30": "PCRI ERC", "S31": "PCRI Marie Skłodowska-Curie",
          "S61": "ANR (actions France 2030)"}
CODE = re.compile(r"\b(?:S\d{2}|D-\d{2})\b")


def sans_codes(texte: str | None) -> str | None:
    """Texte affiché sur le site sans code de source (Sxx) ni de décision (D-xx), incompris des lecteurs."""
    if not texte:
        return texte
    t = re.sub(r"\s*\((?:complément de |voir )?(?:S\d{2}|D-\d{2})(?:[ ,et]+(?:S\d{2}|D-\d{2}))*\)", "", texte)
    t = re.sub(r"\s*[;,]\s*voir (?:S\d{2}|D-\d{2})\b", "", t)
    if CODE.search(t):
        raise ValueError(f"Code de source ou de décision dans un texte du site : {t!r}")
    return t.strip()
PRIVATE = {"S56", "S57", "S67", "S68"}  # tables internes du périmètre, non diffusées



def sources() -> list[dict]:
    rows = yaml.safe_load((ROOT / "config" / "sources.yaml").read_text(encoding="utf-8"))["sources"]
    keep = [s for s in rows if (s["lot"] == "lot-1" or s["id"] in COMPLEMENTS) and s["id"] not in PRIVATE]
    return [{"id": s["id"], "nom": sans_codes(s["nom"]), "producteur": sans_codes(s["producteur"]),
             "licence": sans_codes(s["licence"]),
             "url": s["url"], "role": COMPLEMENTS.get(s["id"], ROLE_DEFAUT),
             "court": COURTS.get(s["id"]) or sans_codes(s["nom"].split(" : ")[0])} for s in keep]


def dispositifs() -> list[dict]:
    with (ROOT / "config" / "referentiels" / "funding_instruments.csv").open(encoding="utf-8") as f:
        rows = list(csv.DictReader(f))
    by_id = {r["instrument_id"]: r for r in rows}
    # Libellés lisibles (D-29), comme en base : « Programme Blanc » pour BLANC et Blanc 2013
    with (ROOT / "config" / "referentiels" / "libelles_dispositifs.csv").open(encoding="utf-8") as f:
        lisibles = {r["instrument_id"]: r["libelle"] for r in csv.DictReader(f)}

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
            ({"code": r["code"].split("/", 1)[-1], "libelle": lisibles.get(r["instrument_id"], r["label"]),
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


def couverture() -> dict:
    """Financeurs couverts, partiellement couverts ou absents de l'outil, et autres financements absents
    (page Sources du site)."""
    data = yaml.safe_load((ROOT / "config" / "financeurs.yaml").read_text(encoding="utf-8"))
    rows = [f for f in data["financeurs"] if f["code"] == f["financeur_canonique"]]
    return {
        "financeurs": [{"nom": f["financeur"], "type": f.get("type"), "presence": f["presence_outil"],
                        "note": f["note_outil"]} for f in rows],
        "autres": data.get("financements_absents", []),
    }



def questions() -> dict:
    """Grammaire de l'encart « Poser une question » (config/questions.yaml), sans les commentaires."""
    data = yaml.safe_load((ROOT / "config" / "questions.yaml").read_text(encoding="utf-8"))
    return {"version": data["version"], "intentions": data["intentions"],
            "trous": [{"parametre": t["parametre"], "libelle": t["libelle"]} for t in data["trous"]],
            "exemples": data["exemples"]}


def build() -> dict:
    return {"sources": sources(), "dispositifs": dispositifs(), "financeurs": financeurs(), "couverture": couverture(),
            "questions": questions()}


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
