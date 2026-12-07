"""Génère docs/sources.md à partir de config/sources.yaml.

Usage : python scripts/render_sources_doc.py

Chaque source est rendue avec ses liens cliquables : URL de référence, endpoints,
fiches data.gouv.fr (datasets / dataservices), jeux ODS du MESRE et de la Région
Île-de-France, jeux data.europa.eu.
"""
from __future__ import annotations

import re
from pathlib import Path

import yaml

ROOT = Path(__file__).resolve().parents[1]
SRC = ROOT / "config" / "sources.yaml"
OUT = ROOT / "docs" / "sources.md"

HEX24 = re.compile(r"\b[0-9a-f]{24}\b")
ODS_ESR = re.compile(r"\b(fr-esr-[a-z0-9_\-]+|export-des-financements-exposes-dans-scanr|organismes-[a-z0-9\-]+)\b")
LOTS = ["lot-1", "lot-2", "lot-3", "hors-perimetre"]
LOT_LABEL = {
    "lot-1": "Lot 1 (MVP)",
    "lot-2": "Lot 2",
    "lot-3": "Lot 3",
    "hors-perimetre": "Hors périmètre (parking lot)",
}


def derived_links(src: dict) -> list[str]:
    """Construit les URLs de fiches à partir des identifiants cités dans la source."""
    links: list[str] = []
    dg = str(src.get("datagouv") or "")
    # Segments séparés par ';' : un segment contenant 'dataservice' désigne des API (dataservices)
    for seg in dg.split(";"):
        kind = "dataservices" if "dataservice" in seg else "datasets"
        for hid in HEX24.findall(seg):
            links.append(f"https://www.data.gouv.fr/{kind}/{hid}/")
    text = " ".join(str(src.get(k) or "") for k in ("endpoint", "autre_portail"))
    for oid in sorted(set(ODS_ESR.findall(text))):
        links.append(f"https://data.enseignementsup-recherche.gouv.fr/explore/dataset/{oid}/")
    if "data.iledefrance.fr" in text:
        for oid in sorted(set(re.findall(r"datasets/([a-z0-9_\-]+)/records", text))):
            links.append(f"https://data.iledefrance.fr/explore/dataset/{oid}/")
    m = re.search(r"data\.europa\.eu : ([^;)]+)", text)
    if m:
        for slug in [t.strip().split(" ")[0] for t in m.group(1).split(",")]:
            if slug:
                links.append(f"https://data.europa.eu/data/datasets/{slug}")
    return links


def md_escape(s: object) -> str:
    return str(s if s is not None else "").replace("|", "\\|").replace("\n", " ")


def main() -> None:
    data = yaml.safe_load(SRC.read_text(encoding="utf-8"))["sources"]
    lines = [
        "# Catalogue des sources",
        "",
        (
            "> Fichier généré par `scripts/render_sources_doc.py` à partir de "
            "[`config/sources.yaml`](../config/sources.yaml). Ne pas éditer à la main."
        ),
        (
            "> Inventaire d'origine : [`docs/inventaire/Sources_projets_finances_Paris-Saclay.xlsx`]"
            "(inventaire/Sources_projets_finances_Paris-Saclay.xlsx)."
        ),
        "",
        "## Vue d'ensemble",
        "",
        "| ID | Source | Lot | Priorité | Statut | Lien principal |",
        "|---|---|---|---|---|---|",
    ]
    for s in data:
        lines.append(
            f"| [{s['id']}](#{s['id'].lower()}) | {md_escape(s['nom'])} | {LOT_LABEL[s['lot']]} | "
            f"{s['priorite']} | {md_escape(s['statut_verification'])} | <{s['url']}> |"
        )
    for lot in LOTS:
        lines += ["", f"## {LOT_LABEL[lot]}", ""]
        for s in [x for x in data if x["lot"] == lot]:
            urls = list(dict.fromkeys(s.get("urls", []) + derived_links(s)))
            lines += [
                f"### {s['id']}",
                "",
                f"**{s['nom']}** ({s['producteur']}) : {s['bloc']}",
                "",
                f"- Financeurs couverts : {s['financeurs_couverts']}",
                f"- Granularité : {s['granularite']}",
                f"- Clé de rattachement labo : {s['cle_rattachement_labo']}",
                f"- Couverture : {s['couverture_temporelle']} ; volume constaté : {s['volume_constate']}",
                f"- Formats : {s['formats']} ; licence : {s['licence']}",
                f"- Endpoint : `{s['endpoint']}`",
                f"- Accès MCP : {s['acces_mcp']}",
                f"- data.gouv.fr : {s['datagouv'] or 'n/a'} ; autre portail : {s['autre_portail'] or 'n/a'}",
                f"- Statut : {s['statut_verification']} ; priorité {s['priorite']}",
            ]
            if s.get("remarques"):
                lines.append(f"- Remarques : {s['remarques']}")
            lines.append("- Liens :")
            lines += [f"  - <{u}>" for u in urls]
            lines.append("")
    OUT.write_text("\n".join(lines) + "\n", encoding="utf-8")
    print(f"{OUT.relative_to(ROOT)} : {len(data)} sources")


if __name__ == "__main__":
    main()
