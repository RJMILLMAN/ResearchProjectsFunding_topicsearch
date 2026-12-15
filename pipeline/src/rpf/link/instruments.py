"""Dispositifs de financement (M1.5) : amorçage de funding_instrument pour l'ANR et Horizon Europe.

Deux étapes :
1. build_seed lit les fichiers sources (ANR_01, ANR_02, CORDIS Horizon Europe) et écrit un référentiel versionné,
   config/referentiels/funding_instruments.csv : un dispositif par code présent dans la source, sans libellé inventé
   (une source sans libellé donne le code comme libellé). Seule normalisation : les codes ANR qui ne diffèrent que
   par la casse (LabCom et LABCOM) forment un seul dispositif, écrit comme dans le plus grand nombre de projets ;
   toutes les écritures sont gardées dans la colonne variantes (décision du porteur du 14/12/2026).
2. build_sql charge ce référentiel dans la base (script rejouable).

Arborescence : un nœud par programme (ANR DGDS, PIA, Horizon 2020, Horizon Europe), puis pour Horizon Europe un nœud
par partie de programme (base légale CORDIS, libellé officiel) ; un type d'action (fundingScheme) est placé sous la
partie de programme si tous ses projets en relèvent, sinon directement sous Horizon Europe.
"""
from __future__ import annotations

import csv
import hashlib
import io
import re
import zipfile
from collections import Counter, defaultdict
from pathlib import Path

from rpf.config import CONFIG_DIR
from rpf.link.referentiel import _q

SEED = CONFIG_DIR / "referentiels" / "funding_instruments.csv"
FIELDS = ("instrument_id", "funder_id", "code", "label", "programme", "parent_id", "source", "n_projets",
          "premiere_annee", "derniere_annee", "variantes")
DB_COLUMNS = ("instrument_id", "funder_id", "code", "label", "programme", "parent_id")
ROOTS = [
    {"funder_id": "ANR", "code": "DGDS", "label": "Appels à projets de l'ANR (DOS et DGDS)",
     "programme": "ANR hors PIA", "source": "S09"},
    {"funder_id": "ANR", "code": "PIA", "label": "PIA et France 2030 opérés par l'ANR (DGPIE)",
     "programme": "PIA / France 2030", "source": "S10"},
    {"funder_id": "EC", "code": "H2020", "label": "Horizon 2020", "programme": "Horizon 2020", "source": "S27"},
    {"funder_id": "EC", "code": "HE", "label": "Horizon Europe", "programme": "Horizon Europe", "source": "S27"},
]
_LEGAL_BASIS = re.compile(r"HORIZON\.\d\.\d|EURATOM2027")
_SCHEME = re.compile(r"(HORIZON|EURATOM)-[A-Za-z0-9-]+")


def _row(funder, code, label, programme, parent, source, counts=None, variants=()):
    n, first, last = counts or ("", "", "")
    return {"instrument_id": f"{funder}:{code}", "funder_id": funder, "code": code, "label": label,
            "programme": programme, "parent_id": f"{funder}:{parent}" if parent else "", "source": source,
            "n_projets": str(n), "premiere_annee": str(first), "derniere_annee": str(last),
            "variantes": " | ".join(sorted(variants)) if len(variants) > 1 else ""}


def _merge_case_variants(codes: dict[str, tuple]) -> list[tuple[str, tuple, list[str]]]:
    """Regroupe les codes qui ne diffèrent que par la casse (écriture du plus grand nombre de projets)."""
    groups = defaultdict(list)
    for code, counts in codes.items():
        groups[code.casefold()].append((code, counts))
    merged = []
    for items in groups.values():
        canon = sorted(items, key=lambda x: (-x[1][0], x[0]))[0][0]
        firsts = [c[1] for _, c in items if c[1] != ""]
        lasts = [c[2] for _, c in items if c[2] != ""]
        counts = (sum(c[0] for _, c in items), min(firsts, default=""), max(lasts, default=""))
        merged.append((canon, counts, [code for code, _ in items]))
    return merged


def resolve_code(rows: list[dict], parent_id: str, raw: str) -> str | None:
    """instrument_id d'un code ANR tel qu'écrit dans une source (écriture retenue ou variante de casse)."""
    for r in rows:
        if r["parent_id"] == parent_id and (r["label"] == raw or raw in r["variantes"].split(" | ")):
            return r["instrument_id"]
    return None


def _xlsx_codes(path: Path, code_col: str, year_col: str) -> dict[str, tuple[int, int, int]]:
    import openpyxl

    rows = openpyxl.load_workbook(path, read_only=True).worksheets[0].iter_rows(values_only=True)
    header = list(next(rows))
    ci, yi = header.index(code_col), header.index(year_col)
    count, years = Counter(), defaultdict(set)
    for r in rows:
        if r[ci] is None:
            continue
        code = str(r[ci]).strip()
        count[code] += 1
        if r[yi] is not None:
            years[code].add(int(r[yi]))
    return {c: (n, min(years[c], default=""), max(years[c], default="")) for c, n in count.items()}


def build_seed(anr01_xlsx: Path, anr02_xlsx: Path, cordis_he_zip: Path) -> list[dict]:
    rows = [_row(r["funder_id"], r["code"], r["label"], r["programme"], None, r["source"]) for r in ROOTS]
    for parent, path, col, ycol, source in (
        ("DGDS", anr01_xlsx, "Programme.Acronyme", "AAP.Edition", "S09"),
        ("PIA", anr02_xlsx, "Action.Titre.Francais", "Action.Edition", "S10"),
    ):
        programme = next(r["programme"] for r in ROOTS if r["code"] == parent)
        for code, counts, variants in _merge_case_variants(_xlsx_codes(path, col, ycol)):
            rows.append(_row("ANR", f"{parent}/{code}", code, programme, parent, source, counts, variants))
    with zipfile.ZipFile(cordis_he_zip) as z:
        with z.open("legalBasis.csv") as f:
            titles = defaultdict(Counter)
            for r in csv.DictReader(io.TextIOWrapper(f, encoding="utf-8-sig"), delimiter=";"):
                titles[r["legalBasis"]][r["title"]] += 1
        with z.open("project.csv") as f:
            reader = csv.DictReader(io.TextIOWrapper(f, encoding="utf-8-sig"), delimiter=";")
            projects = [
                p for p in reader
                if _LEGAL_BASIS.fullmatch(p["legalBasis"] or "") and _SCHEME.fullmatch(p["fundingScheme"] or "")
            ]
    def counts(items):
        years = [int(p["startDate"][:4]) for p in items if re.match(r"\d{4}", p["startDate"] or "")]
        return len(items), min(years, default=""), max(years, default="")
    by_part, by_scheme = defaultdict(list), defaultdict(list)
    for p in projects:
        by_part[p["legalBasis"]].append(p)
        by_scheme[p["fundingScheme"]].append(p)
    for part, items in by_part.items():
        rows.append(_row("EC", part, titles[part].most_common(1)[0][0], "Horizon Europe", "HE", "S27", counts(items)))
    for scheme, items in by_scheme.items():
        parts = {p["legalBasis"] for p in items}
        parent = parts.pop() if len(parts) == 1 else "HE"
        rows.append(_row("EC", scheme, scheme, "Horizon Europe", parent, "S27", counts(items)))
    return sorted(rows, key=lambda r: r["instrument_id"])


def build_h2020_parts(pcri_h2020: Path) -> list[dict]:
    """Parties de programme Horizon 2020 (M2.3) d'après la PCRI H2020 (S29) : un dispositif par programme_code,
    libellé officiel anglais publié dans la source, rattaché au nœud Horizon 2020."""
    import pandas as pd

    df = pd.read_parquet(pcri_h2020, columns=["project_id", "programme_code", "programme_name_en", "call_year"])
    df = df.dropna(subset=["programme_code"]).drop_duplicates("project_id")
    rows = []
    for code, items in df.groupby("programme_code"):
        label = Counter(items["programme_name_en"].dropna().str.strip()).most_common(1)
        years = items["call_year"].dropna().astype(int)
        counts = (len(items), years.min() if len(years) else "", years.max() if len(years) else "")
        rows.append(_row("EC", f"H2020/{code}", label[0][0] if label else code, "Horizon 2020", "H2020", "S29",
                         counts))
    return rows


def merge_h2020_parts(seed: list[dict], parts: list[dict]) -> list[dict]:
    """Remplace les parties Horizon 2020 du référentiel par celles de la PCRI, sans toucher au reste."""
    kept = [r for r in seed if not (r["programme"] == "Horizon 2020" and r["source"] == "S29")]
    return sorted(kept + parts, key=lambda r: r["instrument_id"])


def write_seed(rows: list[dict], path: Path = SEED) -> None:
    with path.open("w", encoding="utf-8", newline="") as f:
        w = csv.DictWriter(f, fieldnames=FIELDS, lineterminator="\n")
        w.writeheader()
        w.writerows(rows)


def load_seed(path: Path = SEED) -> list[dict]:
    with path.open(encoding="utf-8", newline="") as f:
        return list(csv.DictReader(f))


def validate(rows: list[dict], funder_ids: set[str], aliases: dict[str, str]) -> None:
    ids = [r["instrument_id"] for r in rows]
    if len(ids) != len(set(ids)):
        raise ValueError("instrument_id en double")
    for r in rows:
        if r["funder_id"] not in funder_ids:
            raise ValueError(f"{r['instrument_id']} : financeur inconnu")
        if r["instrument_id"] != f"{r['funder_id']}:{r['code']}":
            raise ValueError(f"{r['instrument_id']} : identifiant incohérent")
        if r["parent_id"] and r["parent_id"] not in ids:
            raise ValueError(f"{r['instrument_id']} : parent inconnu {r['parent_id']}")
        if any(";" in r[c] or "$rpf$" in r[c] for c in DB_COLUMNS):
            raise ValueError(f"{r['instrument_id']} : caractère interdit")
    for alias, instrument in aliases.items():
        if instrument not in ids:
            raise ValueError(f"Alias {alias} : dispositif inconnu {instrument}")


def alias_instruments(funders: list[dict]) -> dict[str, str]:
    """Alias de programme de config/financeurs.yaml vers leur dispositif (les alias sans dispositif sont omis)."""
    return {
        f["code"]: f["dispositif"] for f in funders if f["code"] != f["financeur_canonique"] and f.get("dispositif")
    }


def fingerprint(rows: list[dict]) -> str:
    lines = sorted("|".join(r[c] for c in DB_COLUMNS) for r in rows)
    return hashlib.md5("\n".join(lines).encode()).hexdigest()


FINGERPRINT_SQL = (
    "select count(*), md5(string_agg(concat_ws('|', instrument_id, funder_id, code, label, coalesce(programme, ''), "
    "coalesce(parent_id, '')), E'\\n' order by concat_ws('|', instrument_id, funder_id, code, label, "
    "coalesce(programme, ''), coalesce(parent_id, '')) collate \"C\")) from funding_instrument"
)


def build_sql(rows: list[dict]) -> list[str]:
    """Script rejouable en une transaction : table temporaire, insertion ou mise à jour, puis retrait des dispositifs
    ANR que le référentiel ne contient plus (codes fusionnés). Une clé étrangère bloque le retrait d'un dispositif
    déjà utilisé par un projet : le script échoue alors au lieu de perdre un rattachement.

    Forme compacte : les codes dont l'identifiant se déduit du parent (code = <code parent>/<libellé>, même financeur
    et même programme que le parent) sont passés en liste et reconstruits en SQL ; les autres lignes sont explicites.
    """
    by_id = {r["instrument_id"]: r for r in rows}
    groups, explicit = {}, []
    for r in rows:
        parent = by_id.get(r["parent_id"])
        if (parent and r["code"] == f"{parent['code']}/{r['label']}" and r["programme"] == parent["programme"]
                and r["funder_id"] == parent["funder_id"]):
            groups.setdefault(r["parent_id"], []).append(r["label"])
        else:
            explicit.append(r)
    parts = ["select * from (values\n  " + ",\n  ".join(
        "(" + ", ".join(_q(r[c] or None) for c in DB_COLUMNS) + ")" for r in explicit) + "\n) v"]
    for pid, labels in sorted(groups.items()):
        parent = by_id[pid]
        arr = "array[" + ", ".join(_q(x) for x in sorted(labels)) + "]"
        parts.append(
            f"select {_q(parent['funder_id'] + ':' + parent['code'] + '/')} || x, {_q(parent['funder_id'])}, "
            f"{_q(parent['code'] + '/')} || x, x, {_q(parent['programme'])}, {_q(pid)} from unnest({arr}) as x"
        )
    cols = ", ".join(DB_COLUMNS)
    updates = ", ".join(f"{c} = excluded.{c}" for c in DB_COLUMNS[1:])
    owned = ", ".join(_q(pid) for pid in sorted(groups))
    return [
        "drop table if exists tmp_fi",
        f"create temp table tmp_fi ({', '.join(c + ' text' for c in DB_COLUMNS)}) on commit drop",
        f"insert into tmp_fi ({cols})\n" + "\nunion all\n".join(parts),
        (f"insert into funding_instrument ({cols}) select {cols} from tmp_fi\n"
         f"on conflict (instrument_id) do update set {updates}"),
        (f"delete from funding_instrument f where f.parent_id in ({owned}) "
         "and not exists (select 1 from tmp_fi t where t.instrument_id = f.instrument_id)"),
    ]
