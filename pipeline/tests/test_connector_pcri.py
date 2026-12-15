"""Connecteurs PCRI (M2.3) : regroupement par projet, dispositifs, identifiants, réunion des lignes identiques."""
import json

import pandas as pd

from rpf.connectors.pcri import (
    ErcConnector,
    H2020Connector,
    HorizonEuropeConnector,
    instrument_id,
    participant_role,
)
from rpf.link.instruments import build_h2020_parts, merge_h2020_parts

SEED = [{"instrument_id": i} for i in ("EC:HE", "EC:H2020", "EC:HORIZON.1.1", "EC:HORIZON.2.1", "EC:H2020/ERC")]


def _write(tmp_path, source, dataset, rows):
    d = tmp_path / source
    d.mkdir()
    pd.DataFrame(rows).to_parquet(d / f"{dataset}.parquet")
    return d


def test_instrument_and_role_rules():
    ids = {r["instrument_id"] for r in SEED}
    assert instrument_id(ids, "HE", "HORIZON.2.1") == "EC:HORIZON.2.1"
    assert instrument_id(ids, "HE", "MISSION") == "EC:HE"            # absent du référentiel : le programme
    assert instrument_id(ids, "H2020", "ERC") == "EC:H2020/ERC"
    assert participant_role("Coordinator", "beneficiary") == "coordinateur"
    assert participant_role("PI", None) == "coordinateur"
    assert participant_role("Partner", "associated partner") == "partenaire associé"
    assert participant_role("Partner", "thirdparty") == "entité affiliée"


def test_horizon_europe_to_staging(tmp_path):
    base = {"framework": "Horizon Europe", "project_id": 101046016, "acronym": "ACR", "title_project": "A title",
            "abstract": "An abstract", "call_year": 2022, "programme_code": "HORIZON.2.1", "action_id": "RIA",
            "action_detail_id": None, "free_keywords": "a|b", "destination_name_en": "Health", "status_code": "SIGNED"}
    rows = [
        {**base, "entities_name": "Centre national de la recherche scientifique", "entities_id": "n2X5f",
         "entities_id_source": "paysage", "siren_main": "180089013", "generalpic": "999997930",
         "numero_national_de_structure": "199911764w", "structure_name": "Institut de biologie structurale",
         "role": "Coordinator", "participates_as": "beneficiary", "fund_eur": 100.0, "country_name_fr": "France"},
        {**base, "entities_name": "CERCA Institution", "entities_id": "X", "entities_id_source": None,
         "role": "Partner", "participates_as": "beneficiary", "fund_eur": 10.0, "country_name_fr": "Espagne"},
        {**base, "entities_name": "CERCA Institution", "entities_id": "X", "entities_id_source": None,
         "role": "Partner", "participates_as": "beneficiary", "fund_eur": 5.0, "country_name_fr": "Espagne"},
    ]
    d = _write(tmp_path, "S28", "fr-esr-horizon-projects-entities", rows)
    c = HorizonEuropeConnector(tmp_path / "raw", seed=SEED)
    (r,) = list(c.to_staging(d))
    assert r.source_record_id == "101046016" and r.funder_id == "EC" and r.language == "en"
    assert r.instrument_code == "EC:HORIZON.2.1" and r.instrument_detail == "RIA" and r.funded_amount == 115.0
    assert r.keywords == ["a", "b"] and r.funder_classification == ["Health"]
    lab, cerca = r.participants
    assert lab.raw_name == "Institut de biologie structurale" and lab.rnsr == "199911764W"
    assert lab.managing_institution.startswith("Centre national") and lab.paysage_id == "n2X5f"
    assert lab.siren == "180089013" and lab.pic == "999997930" and lab.role == "coordinateur"
    assert cerca.funded_amount == 15.0 and c.stats["participations_reunies"] == 1


def test_erc_uses_grant_type_and_default_part(tmp_path):
    rows = [{"framework": "Horizon 2020", "project_id": 694512, "acronym": "ERCX", "call_year": 2015,
             "destination_code": "ADG", "panel_name": "PE1", "entities_name": "Université Paris-Saclay",
             "entities_id": "G2qA7", "entities_id_source": "paysage", "role_entity": "PI",
             "funding_project": 2500000.0, "funding_entity": 2500000.0, "country_name_fr": "France"}]
    d = _write(tmp_path, "S30", "fr-esr-erc-projects-entities", rows)
    (r,) = list(ErcConnector(tmp_path / "raw", seed=SEED).to_staging(d))
    assert r.instrument_code == "EC:H2020/ERC" and r.instrument_detail == "ADG" and r.title is None
    assert r.funded_amount == 2500000.0 and r.participants[0].role == "coordinateur"


def test_h2020_parts_and_fetch(tmp_path):
    rows = [{"project_id": 1, "programme_code": "ERC", "programme_name_en": "European Research Council (ERC)",
             "call_year": 2014},
            {"project_id": 2, "programme_code": "ERC", "programme_name_en": "European Research Council (ERC)",
             "call_year": 2016},
            {"project_id": 3, "programme_code": None, "programme_name_en": None, "call_year": 2016}]
    path = tmp_path / "h2020.parquet"
    pd.DataFrame(rows).to_parquet(path)
    (part,) = build_h2020_parts(path)
    assert part["instrument_id"] == "EC:H2020/ERC" and part["parent_id"] == "EC:H2020"
    assert (part["n_projets"], part["premiere_annee"], part["derniere_annee"]) == ("2", "2014", "2016")
    old = [{"instrument_id": "EC:H2020", "programme": "Horizon 2020", "source": "S27"},
           {"instrument_id": "EC:H2020/OLD", "programme": "Horizon 2020", "source": "S29"}]
    assert [r["instrument_id"] for r in merge_h2020_parts(old, [part])] == ["EC:H2020", "EC:H2020/ERC"]
    url = ("https://data.enseignementsup-recherche.gouv.fr/api/explore/v2.1/catalog/datasets/"
           "fr-esr-h2020-projects-entities/exports/parquet")
    target = H2020Connector(tmp_path / "raw", seed=SEED).fetch_raw(http_get={url: b"PAR1"}.__getitem__)
    assert json.loads((target / "manifest.json").read_text())["files"]["participations"]["bytes"] == 4


def test_cordis_complement_fills_title_dates_without_overwriting(tmp_path):
    import io
    import zipfile

    from rpf.connectors.cordis import ARCHIVES, URL, CordisComplement, fetch_raw

    buf = io.BytesIO()
    with zipfile.ZipFile(buf, "w") as z:
        z.writestr("project.csv", "﻿id;title;startDate;endDate;totalCost;grantDoi\n"
                   "694512;An ERC title;2016-01-01;2020-12-31;2500000,5;10.3030/694512\n")
    url = URL.format(ARCHIVES["H2020"])
    s27 = fetch_raw(tmp_path / "raw", ("H2020",), http_get={url: buf.getvalue()}.__getitem__)
    comp = CordisComplement.load(s27)
    rows = [{"framework": "Horizon 2020", "project_id": 694512, "call_year": 2015, "destination_code": "ADG",
             "entities_name": "Université Paris-Saclay", "entities_id": "G2qA7", "entities_id_source": "paysage",
             "role_entity": "PI", "funding_project": 2500000.0, "country_name_fr": "France"},
            {"framework": "Horizon 2020", "project_id": 700000, "call_year": 2015, "title_project": "PCRI title",
             "entities_name": "X", "role_entity": "PI", "country_name_fr": "France"}]
    d = _write(tmp_path, "S30", "fr-esr-erc-projects-entities", rows)
    recs = {r.source_record_id: r for r in ErcConnector(tmp_path / "raw", seed=SEED).to_staging(d, comp)}
    r = recs["694512"]
    assert r.title == "An ERC title" and str(r.start_date) == "2016-01-01" and str(r.end_date) == "2020-12-31"
    assert r.total_cost == 2500000.5 and r.grant_doi == "10.3030/694512"
    assert recs["700000"].title == "PCRI title" and recs["700000"].start_date is None
    assert comp.stats["titres_ajoutes"] == 1 and comp.stats["projets_absents"] == 1
