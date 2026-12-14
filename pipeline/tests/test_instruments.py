"""Dispositifs (M1.5) : référentiel versionné, alias de programme, règle de rattachement, script."""
import csv
import io
import zipfile

import openpyxl

from rpf import config
from rpf.link import funders, instruments

FUNDER_IDS = {r["funder_id"] for r in funders.funder_rows(config.funders())}


def test_seed_is_valid_and_aliases_resolve():
    rows = instruments.load_seed()
    aliases = instruments.alias_instruments(config.funders())
    instruments.validate(rows, FUNDER_IDS, aliases)
    assert aliases == {"ANR-PIA": "ANR:PIA", "H2020": "EC:H2020", "HE": "EC:HE", "ERC-HE": "EC:HORIZON.1.1",
                       "MSCA-HE": "EC:HORIZON.1.2", "EIC": "EC:HORIZON.3.1"}


def test_seed_structure():
    rows = {r["instrument_id"]: r for r in instruments.load_seed()}
    assert len(rows) == 570
    assert rows["EC:HORIZON-ERC"]["parent_id"] == "EC:HORIZON.1.1"
    assert rows["EC:HORIZON-RIA"]["parent_id"] == "EC:HE"
    assert rows["EC:HORIZON.1.2"]["label"] == "Marie Skłodowska-Curie Actions (MSCA)"
    assert rows["ANR:DGDS/EMCO"]["parent_id"] == "ANR:DGDS" and rows["ANR:PIA/EMCO"]["parent_id"] == "ANR:PIA"
    assert all(r["parent_id"] or r["code"] in {"DGDS", "PIA", "H2020", "HE"} for r in rows.values())


def _xlsx(path, header, data):
    wb = openpyxl.Workbook()
    ws = wb.active
    ws.append(header)
    for r in data:
        ws.append(r)
    wb.save(path)


def _cordis(path, projects, bases):
    with zipfile.ZipFile(path, "w") as z:
        for name, header, data in (("project.csv", ["legalBasis", "fundingScheme", "startDate"], projects),
                                   ("legalBasis.csv", ["legalBasis", "title"], bases)):
            buf = io.StringIO()
            w = csv.writer(buf, delimiter=";")
            w.writerow(header)
            w.writerows(data)
            z.writestr(name, buf.getvalue())


def test_build_seed_rules(tmp_path):
    _xlsx(tmp_path / "a1.xlsx", ["Programme.Acronyme", "AAP.Edition"],
          [["AAPG2024", 2024], ["AAPG2024", 2024], ["X", 2010]])
    _xlsx(tmp_path / "a2.xlsx", ["Action.Titre.Francais", "Action.Edition"], [["X", 2011]])
    _cordis(tmp_path / "he.zip",
            [["HORIZON.1.1", "HORIZON-ERC", "2022-01-01"], ["HORIZON.2.1", "HORIZON-RIA", "2023-01-01"],
             ["HORIZON.2.4", "HORIZON-RIA", "2024-01-01"], ["false", "HORIZON-RIA", "2024-01-01"]],
            [["HORIZON.1.1", "European Research Council (ERC)"], ["HORIZON.2.1", "Health"], ["HORIZON.2.4", "Digital"]])
    rows = {r["instrument_id"]: r for r in instruments.build_seed(tmp_path / "a1.xlsx", tmp_path / "a2.xlsx",
                                                                   tmp_path / "he.zip")}
    assert rows["ANR:DGDS/AAPG2024"]["n_projets"] == "2" and rows["ANR:PIA/X"]["premiere_annee"] == "2011"
    assert rows["EC:HORIZON-ERC"]["parent_id"] == "EC:HORIZON.1.1"   # tous ses projets dans une partie
    assert rows["EC:HORIZON-RIA"]["parent_id"] == "EC:HE"             # plusieurs parties
    assert rows["EC:HORIZON-RIA"]["n_projets"] == "2"                 # ligne à base légale illisible écartée


def test_build_sql_is_one_compact_statement():
    sql = instruments.build_sql(instruments.load_seed())
    assert ";" not in sql and sql.count("unnest(") == 2 and "on conflict (instrument_id) do update" in sql
    assert "'ANR:DGDS/' || x" in sql and "'EC:HORIZON-ERC'" in sql
