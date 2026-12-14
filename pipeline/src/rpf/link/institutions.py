"""Chargement des institutions du périmètre UPSACLAY (M1.4) depuis config/referentiels/upsaclay_institutions.yaml.

Écrit les tables organization (une ligne par institution, org_id = siren:<SIREN>), organization_relation
(prédécesseurs, universités membres associées, établissements-composantes), org_perimeter (nœuds institutionnels de la
règle 2 de config/perimetres.yaml) et relie l'établissement UPSACLAY à son entité juridique.
"""
from __future__ import annotations

import hashlib
import re
from collections import Counter

import yaml

from rpf.config import CONFIG_DIR
from rpf.link.referentiel import _q

REFERENTIAL = CONFIG_DIR / "referentiels" / "upsaclay_institutions.yaml"
ASSIGNED_BY = "S49:2026-12-14"  # org_perimeter.assigned_by : identifiants Paysage lus le 14/12/2026
KINDS = {"institution_publique", "association_fondation"}
RELATIONS = {"predecesseur", "membre", "composante"}
ORG_COLUMNS = ("org_id", "kind", "name", "acronym", "siren", "siret", "ror", "pic", "paysage_id", "is_active")


def load(path=REFERENTIAL) -> dict:
    return yaml.safe_load(path.read_text(encoding="utf-8"))


def luhn_ok(number: str) -> bool:
    digits = [int(c) for c in number][::-1]
    total = sum(d if i % 2 == 0 else (d * 2 - 9 if d * 2 > 9 else d * 2) for i, d in enumerate(digits))
    return total % 10 == 0


def validate(data: dict, node_codes: set[str]) -> None:
    items = data["institutions"]
    codes = [i["code"] for i in items]
    if len(codes) != len(set(codes)) or len({i["org_id"] for i in items}) != len(items):
        raise ValueError("Code ou org_id en double")
    for i in items:
        siren = str(i["siren"])
        if not re.fullmatch(r"\d{9}", siren) or not luhn_ok(siren) or i["org_id"] != f"siren:{siren}":
            raise ValueError(f"{i['code']} : SIREN invalide ou org_id incohérent")
        if i["siret"] and not str(i["siret"]).startswith(siren):
            raise ValueError(f"{i['code']} : SIRET hors SIREN")
        if i["kind"] not in KINDS:
            raise ValueError(f"{i['code']} : type inattendu {i['kind']!r}")
        if i["pic"] and not re.fullmatch(r"\d{9}", str(i["pic"])):
            raise ValueError(f"{i['code']} : PIC mal formé")
        if i["ror"] and not re.fullmatch(r"0[a-z0-9]{6}\d{2}", i["ror"]):
            raise ValueError(f"{i['code']} : ROR mal formé")
        for n in i["noeuds"]:
            if n not in node_codes:
                raise ValueError(f"{i['code']} : nœud inconnu {n}")
        for r in i["relations"]:
            if r["parent"] not in codes or r["relation"] not in RELATIONS:
                raise ValueError(f"{i['code']} : relation invalide {r}")
    for ident in ("ror", "pic", "paysage"):
        values = [i[ident] for i in items if i[ident]]
        if len(values) != len(set(values)):
            raise ValueError(f"Identifiant {ident} porté par deux institutions : résolution ambiguë")


def org_rows(data: dict) -> list[dict]:
    rows = [{
        "org_id": i["org_id"], "kind": i["kind"], "name": i["nom"], "acronym": i["sigle"], "siren": str(i["siren"]),
        "siret": str(i["siret"]) if i["siret"] else None, "ror": i["ror"], "pic": str(i["pic"]) if i["pic"] else None,
        "paysage_id": i["paysage"], "is_active": "true" if i["actif"] else "false",
    } for i in data["institutions"]]
    return sorted(rows, key=lambda r: r["org_id"])


def relation_rows(data: dict) -> list[tuple[str, str, str]]:
    by_code = {i["code"]: i["org_id"] for i in data["institutions"]}
    return sorted(
        (i["org_id"], by_code[r["parent"]], r["relation"]) for i in data["institutions"] for r in i["relations"]
    )


def node_rows(data: dict) -> list[tuple[str, str]]:
    return sorted((i["org_id"], n) for i in data["institutions"] for n in i["noeuds"])


def fingerprint(data: dict) -> str:
    """MD5 attendu de FINGERPRINT_SQL (organisations, relations, rattachements, dans cet ordre)."""
    parts = ["|".join(r[c] or "" for c in ORG_COLUMNS) for r in org_rows(data)]
    parts += ["|".join(t) for t in relation_rows(data)]
    parts += [f"{o}|{n}|{ASSIGNED_BY}" for o, n in node_rows(data)]
    return hashlib.md5("\n".join(parts).encode()).hexdigest()


FINGERPRINT_SQL = (
    "select md5(string_agg(l, E'\\n' order by k, l collate \"C\")) from ("
    "select 1 k, concat_ws('|', org_id, kind, name, coalesce(acronym, ''), coalesce(siren, ''), coalesce(siret, ''), "
    "coalesce(ror, ''), coalesce(pic, ''), coalesce(paysage_id, ''), is_active::text) l from organization "
    "where org_id like 'siren:%' "
    "union all select 2, concat_ws('|', child_org_id, parent_org_id, relation) from organization_relation "
    "where child_org_id like 'siren:%' "
    "union all select 3, concat_ws('|', org_id, node_code, assigned_by) from org_perimeter "
    "where establishment_code = 'UPSACLAY' and org_id like 'siren:%') t"
)


def build_sql(data: dict, node_codes: set[str]) -> tuple[list[str], Counter]:
    """Instructions rejouables, à exécuter dans une seule transaction."""
    validate(data, node_codes)
    orgs = org_rows(data)
    values = ",\n  ".join(
        "(" + ", ".join(r[c] if c == "is_active" else _q(r[c]) for c in ORG_COLUMNS) + ")" for r in orgs
    )
    updates = ", ".join(f"{c} = excluded.{c}" for c in ORG_COLUMNS[1:])
    stmts = [(
        f"insert into organization ({', '.join(ORG_COLUMNS)}) values\n  {values}\n"
        f"on conflict (org_id) do update set {updates}"
    )]
    rels = relation_rows(data)
    stmts.append("insert into organization_relation (child_org_id, parent_org_id, relation) values\n  "
                 + ",\n  ".join(f"({_q(c)}, {_q(p)}, {_q(r)})" for c, p, r in rels) + "\non conflict do nothing")
    nodes = node_rows(data)
    stmts.append("insert into org_perimeter (establishment_code, org_id, node_code, assigned_by) values\n  "
                 + ",\n  ".join(f"('UPSACLAY', {_q(o)}, {_q(n)}, {_q(ASSIGNED_BY)})" for o, n in nodes)
                 + "\non conflict do nothing")
    epe = next(i["org_id"] for i in data["institutions"] if i["code"] == data["etablissement"])
    stmts.append(f"update establishment set org_id = {_q(epe)} where establishment_code = {_q(data['etablissement'])}")
    stats = Counter(institutions=len(orgs), relations=len(rels), rattachements=len(nodes),
                    avec_ror=sum(1 for r in orgs if r["ror"]), avec_pic=sum(1 for r in orgs if r["pic"]))
    return stmts, stats
