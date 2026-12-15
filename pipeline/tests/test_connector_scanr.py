"""Connecteur scanR (M2.1) : pagination, champs demandés, financeurs, période D-05, participants."""
import gzip
import json

from rpf.connectors.scanr import SOURCE_FIELDS, ScanrConnector, local_establishment_ids

SEED = [{"instrument_id": "ANR:DGDS/LabCom", "parent_id": "ANR:DGDS", "label": "LabCom",
         "variantes": "LABCOM | LabCom"},
        {"instrument_id": "EC:HE", "parent_id": "", "label": "Horizon Europe", "variantes": ""}]


def _hit(i, **kw):
    return {"_source": {"id": i, **kw}, "sort": [i]}


def test_fetch_paginates_and_never_requests_persons(tmp_path, monkeypatch):
    import rpf.connectors.scanr as mod

    monkeypatch.setattr(mod, "PAGE", 2)
    calls = []

    def post(body):
        calls.append(body)
        pages = [[_hit("A"), _hit("B")], [_hit("C")]]
        return {"hits": {"hits": pages[len(calls) - 1]}}

    c = ScanrConnector(tmp_path / "raw", structure_ids=["201622200R", "G2qA7"], seed=SEED)
    target = c.fetch_raw(post=post)
    assert "persons" not in SOURCE_FIELDS and all(b["_source"] == SOURCE_FIELDS for b in calls)
    assert calls[1]["search_after"] == ["B"] and len(calls) == 2
    lines = gzip.open(target / "hits.jsonl.gz", "rt").read().splitlines()
    assert [json.loads(x)["id"] for x in lines] == ["A", "B", "C"]
    assert json.loads((target / "manifest.json").read_text())["files"]["hits"]["records"] == 3


def test_to_staging_rules(tmp_path):
    d = tmp_path / "S01"
    d.mkdir()
    docs = [
        {"id": "ANR-21-LCV1-0001", "type": "ANR", "year": 2021, "acronym": {"default": "LAB"},
         "label": {"fr": "Titre", "en": "Title"}, "description": {"fr": "Résumé"},
         "action": {"id": "LABCOM"}, "budgetFinanced": 300000,
         "participants": [{"role": "coordinator", "funding": 300000, "id": "ANR-21-LCV1-0001-01",
                           "participant_id": "201622200R", "participant_to_identify": "identified",
                           "structure": {"id": "201622200R", "label": {"default": "C2N"},
                                         "mainAddress": {"city": "Palaiseau", "country": "France"}}},
                          {"role": "participant", "label": {"default": "Société X__-__ANR-21-LCV1-0001-02"}}]},
        {"id": "ANR-08-BLAN-0001", "type": "ANR", "year": 2008, "label": {"fr": "Ancien"}},
        {"id": "101046016", "type": "Horizon Europe", "year": 2022, "label": {"default": "An EU title"},
         "participants": [{"role": "participant", "structure": {"id": "G2qA7", "label": {"fr": "UPSaclay"}}}]},
        {"id": "ILAB-1", "type": "i-LAB", "year": 2022},
    ]
    with gzip.open(d / "hits.jsonl.gz", "wt") as f:
        f.write("\n".join(json.dumps(x) for x in docs))
    c = ScanrConnector(tmp_path / "raw", seed=SEED)
    recs = {r.source_record_id: r for r in c.to_staging(d)}
    assert set(recs) == {"ANR-21-LCV1-0001", "101046016"}
    anr = recs["ANR-21-LCV1-0001"]
    assert anr.funder_id == "ANR" and anr.instrument_code == "ANR:DGDS/LabCom" and anr.title_en == "Title"
    lab, firm = anr.participants
    assert lab.rnsr == "201622200R" and lab.role == "coordinateur" and lab.city == "Palaiseau"
    assert firm.raw_name == "Société X" and firm.rnsr is None and firm.role == "partenaire"
    eu = recs["101046016"]
    assert eu.funder_id == "EC" and eu.instrument_code == "EC:HE" and eu.language == "en"
    assert eu.title == "An EU title" and eu.participants[0].paysage_id == "G2qA7"
    assert c.stats["projets_hors_periode"] == 1 and c.stats["type_sans_financeur:i-LAB"] == 1


def test_local_establishments_exclude_national_bodies():
    ids = local_establishment_ids()
    assert "G2qA7" in ids and "V13Pk" in ids and len(ids) == 9
