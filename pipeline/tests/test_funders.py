"""Référentiel des financeurs (M1.3) : codes, alias, cohérence avec les clés de dédoublonnage."""
import pytest

from rpf import config
from rpf.dedup.keys import canonical_funder, project_key
from rpf.link import funders


def test_codes_unique_and_aliases_point_to_canonical():
    data = config.funders()
    funders.validate(data)
    al = funders.aliases(data)
    assert al["ANR-PIA"] == "ANR"
    assert {c for c, t in al.items() if t == "EC"} == {"EC", "H2020", "HE", "ERC", "ERC-HE", "MSCA-HE", "EIC"}


def test_eu_programme_aliases_share_the_ec_project_key():
    # Un même numéro de convention donne la même clé de projet, quel que soit le programme déclaré.
    for code in ("EC", "H2020", "HE", "ERC", "EIC"):
        assert canonical_funder(code) == "EC"
        assert project_key(code, "10.3030/101004319") == "EC:101004319"


def test_funder_rows():
    rows = funders.funder_rows(config.funders())
    assert len(rows) == 26 and [r["funder_id"] for r in rows] == sorted(r["funder_id"] for r in rows)
    ec = next(r for r in rows if r["funder_id"] == "EC")
    assert ec["country"] == "EU" and ec["ror"] == "00k4n6c32" and ec["openalex_id"] == "F4320320300"
    sgpi = next(r for r in rows if r["funder_id"] == "SGPI")
    assert sgpi["openalex_id"] is None and sgpi["country"] == "FR"
    assert all(r["ror"] is None or not r["ror"].startswith("http") for r in rows)


def test_unknown_canonical_is_rejected():
    bad = [dict(f) for f in config.funders()]
    bad[1]["financeur_canonique"] = "INCONNU"
    with pytest.raises(ValueError):
        funders.validate(bad)


def test_build_sql_is_idempotent_upsert():
    sql, stats = funders.build_sql(config.funders())
    assert stats == {"financeurs": 26, "alias": 7}
    assert sql.count(";") == 1 and "on conflict (funder_id) do update" in sql
