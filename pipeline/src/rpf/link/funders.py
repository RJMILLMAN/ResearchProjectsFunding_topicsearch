"""Chargement du référentiel des financeurs (M1.3) depuis config/financeurs.yaml.

Une ligne de la table funder par financeur canonique, c'est-à-dire par clé de dédoublonnage des projets
(docs/dedoublonnage.md) : les sous-programmes européens (H2020, Horizon Europe, ERC, MSCA, EIC) partagent la clé EC,
les projets PIA / France 2030 opérés par l'ANR la clé ANR. Ces entrées sont des alias : leurs identifiants OpenAlex,
Crossref et ROR restent dans la configuration et servent à reconnaître le financeur dans les sources ; elles seront
chargées comme programmes avec les dispositifs (M1.5).
"""
from __future__ import annotations

import hashlib
from collections import Counter

from rpf.dedup.keys import canonical_funder
from rpf.link.referentiel import _q

ROR_PREFIX = "https://ror.org/"
COUNTRY_BY_SCOPE = {"National": "FR", "Régional": "FR", "Local": "FR", "Européen": "EU", "Européen / régional": "EU"}
COLUMNS = ("funder_id", "name", "funder_type", "country", "openalex_id", "crossref_funder_id", "ror",
           "openaire_short_name")


def _blank(value) -> str | None:
    value = "" if value is None else str(value).strip()
    return value or None


def aliases(funders: list[dict]) -> dict[str, str]:
    """Code de configuration vers code du financeur canonique (identité pour un financeur canonique)."""
    return {f["code"]: f["financeur_canonique"] for f in funders}


def validate(funders: list[dict]) -> None:
    codes = [f["code"] for f in funders]
    if len(codes) != len(set(codes)):
        raise ValueError("Codes de financeurs en double dans config/financeurs.yaml")
    canon = {f["code"] for f in funders if f["code"] == f["financeur_canonique"]}
    for f in funders:
        target = f["financeur_canonique"]
        if target not in canon:
            raise ValueError(f"{f['code']} : financeur canonique inconnu {target!r}")
        if canonical_funder(target) != target:
            raise ValueError(f"{target} : la clé de dédoublonnage le ramène à {canonical_funder(target)}")
        if f["perimetre"] not in COUNTRY_BY_SCOPE:
            raise ValueError(f"{f['code']} : périmètre inattendu {f['perimetre']!r}")


def funder_rows(funders: list[dict]) -> list[dict]:
    """Lignes de la table funder, triées par funder_id."""
    validate(funders)
    rows = []
    for f in funders:
        if f["code"] != f["financeur_canonique"]:
            continue
        ror = _blank(f["ror"])
        rows.append({
            "funder_id": f["code"],
            "name": f["financeur"],
            "funder_type": _blank(f["type"]),
            "country": COUNTRY_BY_SCOPE[f["perimetre"]],
            "openalex_id": _blank(f["openalex_funder_id"]),
            "crossref_funder_id": _blank(f["crossref_funder_id"]),
            "ror": ror.removeprefix(ROR_PREFIX) if ror else None,
            "openaire_short_name": _blank(f["openaire_funding_short_name"]),
        })
    return sorted(rows, key=lambda r: r["funder_id"])


def fingerprint(rows: list[dict]) -> str:
    """MD5 identique à celui calculé en base (concaténation des colonnes, vide pour null, tri par funder_id)."""
    lines = ["|".join(r[c] or "" for c in COLUMNS) for r in rows]
    return hashlib.md5("\n".join(lines).encode()).hexdigest()


FINGERPRINT_SQL = (
    "select count(*), md5(string_agg(concat_ws('|', funder_id, coalesce(name, ''), coalesce(funder_type, ''), "
    "coalesce(country, ''), coalesce(openalex_id, ''), coalesce(crossref_funder_id, ''), coalesce(ror, ''), "
    "coalesce(openaire_short_name, '')), E'\\n' order by funder_id collate \"C\")) from funder"
)


def build_sql(funders: list[dict]) -> tuple[str, Counter]:
    """Script idempotent : insertion ou mise à jour de chaque financeur canonique (une transaction)."""
    rows = funder_rows(funders)
    values = ",\n  ".join("(" + ", ".join(_q(r[c]) for c in COLUMNS) + ")" for r in rows)
    updates = ", ".join(f"{c} = excluded.{c}" for c in COLUMNS[1:])
    sql = (
        f"insert into funder ({', '.join(COLUMNS)}) values\n  {values}\n"
        f"on conflict (funder_id) do update set {updates};\n"
    )
    stats = Counter(financeurs=len(rows), alias=len(funders) - len(rows))
    return sql, stats
