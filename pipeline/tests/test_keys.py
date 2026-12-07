import pytest

from rpf.dedup.keys import GrantIdError, infer_funder_from_doi, normalize_grant_id, project_key


@pytest.mark.parametrize(
    "raw",
    ["ANR-21-CE30-0035", "anr-21-ce30-0035", "ANR21CE300035", "ANR 21 CE30 0035",
     "10.67599/anr-21-ce30-0035", "https://doi.org/10.67599/ANR-21-CE30-0035"],
)
def test_anr_variants_converge(raw):
    assert normalize_grant_id("ANR", raw) == "ANR-21-CE30-0035"


def test_anr_programme_codes_and_suffix():
    assert normalize_grant_id("ANR", "ANR-10-LABX-0035") == "ANR-10-LABX-0035"
    assert normalize_grant_id("ANR", "ANR-11-IDEX-0003-02") == "ANR-11-IDEX-0003-02"
    assert normalize_grant_id("ANR", "ANR-24-CE07-2808") == "ANR-24-CE07-2808"


@pytest.mark.parametrize("raw", ["101004319", "0101004319", "10.3030/101004319", "GA 101004319"])
def test_eu_variants_converge(raw):
    assert normalize_grant_id("EC", raw) == "101004319"


def test_eu_subprogrammes_share_funder_key():
    assert project_key("ERC", "101004319") == project_key("EC", "10.3030/101004319") == "EC:101004319"


def test_invalid_codes_raise():
    with pytest.raises(GrantIdError):
        normalize_grant_id("ANR", "PHRC-2019-123")
    with pytest.raises(GrantIdError):
        normalize_grant_id("EC", "12")


def test_infer_funder_from_doi():
    assert infer_funder_from_doi("10.67599/anr-21-ce30-0035") == "ANR"
    assert infer_funder_from_doi("https://doi.org/10.3030/690968") == "EC"
    assert infer_funder_from_doi("ANR-21-CE30-0035") is None


def test_generic_funder():
    assert project_key("inca", "  inca_123 ") == "INCA:INCA_123"
