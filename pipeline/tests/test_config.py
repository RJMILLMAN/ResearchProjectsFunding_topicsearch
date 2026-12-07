"""Garde-fous sur la configuration versionnée."""
import re

from rpf import config


def test_source_ids_unique_and_well_formed():
    ids = [s["id"] for s in config.sources()]
    assert len(ids) == len(set(ids))
    assert all(re.fullmatch(r"S\d{2}", i) for i in ids)


def test_every_source_has_url_and_valid_lot():
    for s in config.sources():
        assert s["url"].startswith("http"), s["id"]
        assert s["urls"], s["id"]
        assert s["lot"] in config.VALID_LOTS, s["id"]


def test_lot1_sources_have_endpoint_and_were_tested():
    for s in [x for x in config.sources() if x["lot"] == "lot-1"]:
        assert s["endpoint"], s["id"]
        assert s["statut_verification"].startswith("Testé"), s["id"]


def test_perimeter_scales():
    codes = [e["code"] for e in config.perimeters()["echelles"]]
    assert codes == ["GE", "PE", "ETAB", "LABO"]
    nodes = [n["code"] for e in config.perimeters()["echelles"] for n in e.get("noeuds", [])]
    assert len(nodes) == len(set(nodes))


def test_funders_have_openalex_id_format():
    for f in config.funders():
        if f["openalex_funder_id"]:
            assert re.fullmatch(r"F\d+", f["openalex_funder_id"]), f["financeur"]
