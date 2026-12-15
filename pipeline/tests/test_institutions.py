"""Institutions du périmètre UPSACLAY (M1.4) : identifiants, relations, nœuds."""
import copy

import pytest

from rpf import config
from rpf.link import institutions as inst

NODES = {n["code"] for e in config.perimeters()["echelles"] for n in e.get("noeuds", [])}


def by_code(data):
    return {i["code"]: i for i in data["institutions"]}


def test_referential_is_valid_and_complete():
    data = inst.load()
    inst.validate(data, NODES)
    c = by_code(data)
    assert set(c) == {"UPSACLAY", "UPSACLAY-COMUE", "UPSUD", "UVSQ", "UEVE", "AGROPARISTECH", "CENTRALESUPELEC",
                      "ENS-PARIS-SACLAY", "IOGS", "CEA", "CNRS", "IHES", "INRAE", "INRIA", "INSERM", "ONERA"}
    assert c["UPSACLAY"]["ror"] == "03xjwb503" and str(c["UPSACLAY"]["pic"]) == "897067059"
    assert str(c["UPSACLAY"]["siren"]) == "130026024" and c["UPSACLAY"]["paysage"] == "G2qA7"


def test_identifiers_match_other_config_files():
    c = by_code(inst.load())
    etab = {n["code"]: n["ror"].removeprefix("https://ror.org/")
            for e in config.perimeters()["echelles"] for n in e.get("noeuds", []) if n.get("ror")}
    assert c["AGROPARISTECH"]["ror"] == etab["ETAB-AGROPARISTECH"] and c["IOGS"]["ror"] == etab["ETAB-IOGS"]
    funders = {f["code"]: f for f in config.funders()}
    for code in ("CEA", "CNRS", "INRAE", "INRIA", "INSERM"):
        assert funders[code]["ror"].endswith("/" + c[code]["ror"])


def test_predecessors_carry_no_ambiguous_identifier():
    c = by_code(inst.load())
    assert c["UPSACLAY-COMUE"]["ror"] is None and c["UPSACLAY-COMUE"]["pic"] is None
    assert not c["UPSUD"]["actif"] and c["UPSUD"]["noeuds"] == ["PE-SIGNATURE-PARIS-SUD", "GE-COMPOSANTES-PE"]


def test_shared_identifier_is_rejected():
    data = copy.deepcopy(inst.load())
    by_code(data)["UPSACLAY-COMUE"]["ror"] = "03xjwb503"
    with pytest.raises(ValueError, match="ambiguë"):
        inst.validate(data, NODES)


def test_luhn():
    assert inst.luhn_ok("130026024") and not inst.luhn_ok("130026025")


def test_build_sql():
    stmts, stats = inst.build_sql(inst.load(), NODES)
    assert len(stmts) == 4 and all(";" not in s for s in stmts)
    # 12 rattachements, + ComUE (2 nœuds), UVSQ et UEVE (D-25, 15/12/2026)
    assert stats["institutions"] == 16 and stats["relations"] == 8 and stats["rattachements"] == 16
