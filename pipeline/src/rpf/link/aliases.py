"""Table d'alias des noms sans identifiant (D-26, décidée le 15/12/2026), selon la méthode CRISalid.

Méthode reprise du consortium CRISalid (dépôt CRISalid-esr/crisalid-org-registry : registre fusionné ROR et UAI,
avec un champ aliases) : les variantes de nom d'une institution viennent du registre ROR (S50 : libellés, alias,
acronymes, nom d'affichage), complétées par les noms officiels du référentiel et par les variantes fréquentes
relevées dans les données (config/referentiels/alias_noms_frequents.yaml). Aucune table d'alias toute faite
n'existe dans les dépôts du consortium.

Règles :
- normalisation identique à la clé de participant (rpf.load.norm_text) ; alias de moins de 3 caractères écartés ;
- un alias qui désigne deux institutions est écarté, sauf si la liste des variantes fréquentes tranche ;
- dernière appellation en date : un ancien nom va à l'entité qui l'a porté ; la colonne appellation_retenue donne le
  nom de l'entité active la plus récente (relations predecesseur du référentiel) ;
- nature : etablissement_du_site (rattachement automatique, à valider en V2) ; organisme_national et
  centre_organisme_national_du_site (pas de rattachement, revue D-21).
"""
from __future__ import annotations

import csv
import json
from pathlib import Path

from rpf.config import CONFIG_DIR
from rpf.load import norm_text

REF = CONFIG_DIR / "referentiels"
OUT = REF / "alias_noms.csv"
FIELDS = ("alias", "code", "org_id", "nature", "origine", "appellation_retenue", "statut")
ROR_TYPES = ("ror_display", "label", "alias", "acronym")


def _institutions() -> list[dict]:
    import yaml

    data = yaml.safe_load((REF / "upsaclay_institutions.yaml").read_text(encoding="utf-8"))
    return data["institutions"]


def fetch_ror(institutions: list[dict]) -> dict:
    """Fiches ROR v2 des institutions (réseau) ; à enregistrer hors dépôt et à passer à build()."""
    import httpx

    out = {}
    for i in institutions:
        if i.get("ror"):
            r = httpx.get(f"https://api.ror.org/v2/organizations/{i['ror']}", timeout=60)
            r.raise_for_status()
            out[i["code"]] = r.json()
    return out


def latest_name(code: str, by_code: dict[str, dict]) -> str:
    """Nom de l'entité active la plus récente, en suivant les relations « predecesseur »."""
    seen, cur = set(), by_code[code]
    while cur["code"] not in seen:
        seen.add(cur["code"])
        succ = next((r["parent"] for r in cur.get("relations") or [] if r.get("relation") == "predecesseur"), None)
        if not succ or succ not in by_code:
            break
        cur = by_code[succ]
    return cur["nom"]


def build(ror: dict) -> tuple[list[dict], dict]:
    import yaml

    inst = _institutions()
    by_code = {i["code"]: i for i in inst}
    curated = yaml.safe_load((REF / "alias_noms_frequents.yaml").read_text(encoding="utf-8"))
    excluded = {norm_text(e["alias"]) for e in curated.get("exclusions") or []}
    candidates: dict[str, list[tuple[str, str, str]]] = {}

    def nature_of(code: str) -> str:
        return "organisme_national" if "organisme national" in (by_code[code].get("role") or "") \
            else "etablissement_du_site"

    def add(name: str | None, code: str, nature: str, origine: str) -> None:
        a = norm_text(name)
        if len(a) >= 3 and a not in excluded:
            candidates.setdefault(a, []).append((code, nature, origine))

    for i in inst:
        add(i.get("nom"), i["code"], nature_of(i["code"]), "nom_officiel")
        add(i.get("sigle"), i["code"], nature_of(i["code"]), "nom_officiel")
        for n in (ror.get(i["code"]) or {}).get("names", []):
            if set(n.get("types", [])) & set(ROR_TYPES):
                add(n["value"], i["code"], nature_of(i["code"]), "ror")
    forced = {norm_text(e["alias"]): (e["code"], e["nature"]) for e in curated["alias"]}
    rows, stats = [], {"ecartes_ambigus": []}
    for a in sorted(set(candidates) | set(forced)):
        if a in forced:
            code, nature = forced[a]
            origins = sorted({o for c, _, o in candidates.get(a, []) if c == code} | {"frequence_lot1"})
        else:
            codes = {c for c, _, _ in candidates[a]}
            if len(codes) > 1:
                stats["ecartes_ambigus"].append(a)
                continue
            code = codes.pop()
            nature = candidates[a][0][1]
            origins = sorted({o for _, _, o in candidates[a]})
        rows.append({"alias": a, "code": code, "org_id": by_code[code]["org_id"], "nature": nature,
                     "origine": " | ".join(origins), "appellation_retenue": latest_name(code, by_code),
                     "statut": "auto_v1_a_valider_v2"})
    stats["alias"] = len(rows)
    return rows, stats


def write(rows: list[dict], path: Path = OUT) -> None:
    with path.open("w", encoding="utf-8", newline="") as f:
        w = csv.DictWriter(f, fieldnames=FIELDS, lineterminator="\n")
        w.writeheader()
        w.writerows(rows)


def load_aliases(path: Path = OUT) -> list[dict]:
    with path.open(encoding="utf-8", newline="") as f:
        return list(csv.DictReader(f))


def main_build(ror_path: Path | None) -> dict:
    ror = json.loads(ror_path.read_text(encoding="utf-8")) if ror_path else fetch_ror(_institutions())
    rows, stats = build(ror)
    write(rows)
    return stats
