"""Chargement en base (M2.4) : priorité des sources, homonymes, provenance, rechargement idempotent.

Les tests qui écrivent en base demandent TEST_DATABASE_URL (service PostgreSQL de la CI) ; sinon ils sont sautés.
"""
import gzip
import json
import os
from pathlib import Path

import pytest

from rpf import load
from rpf.config import REPO_ROOT

DB = os.environ.get("TEST_DATABASE_URL")


def test_norm_text_typographic_apostrophe():
    assert load.norm_text("Commissariat à l’énergie") == load.norm_text("COMMISSARIAT A L'ENERGIE") == \
        "commissariat a l energie"


def test_participant_key_prefers_identifiers():
    assert load.participant_key({"rnsr": "200919203n", "paysage_id": "x"}) == "rnsr:200919203N"
    assert load.participant_key({"paysage_id": "G2qA7", "siren": "1"}) == "paysage:G2qA7"
    assert load.participant_key({"raw_name": "Société Générale d'Études", "city": "Orsay"}) == \
        "nom:societe generale d etudes|orsay"


def _write(tmp_path: Path, source: str, records: list[dict]) -> tuple[Path, Path]:
    staging, raw = tmp_path / "stg" / source / "d", tmp_path / "raw" / source / "d"
    staging.mkdir(parents=True)
    raw.mkdir(parents=True)
    with gzip.open(staging / "projects.jsonl.gz", "wt", encoding="utf-8") as f:
        f.write("\n".join(json.dumps(r) for r in records))
    (raw / "manifest.json").write_text(json.dumps(
        {"fetched_at": "2026-12-15T09:00:00+00:00", "files": {"projets": {"name": "p.csv"}}}))
    return staging, raw


def _rec(source, code, **kw):
    base = {"source_id": source, "source_record_id": code, "funder_id": "ANR", "grant_id_raw": code,
            "participants": []}
    return {**base, **kw}


@pytest.mark.skipif(not DB, reason="TEST_DATABASE_URL absent")
def test_load_priority_homonyms_and_reload(tmp_path):
    import psycopg

    with psycopg.connect(DB, autocommit=True) as conn:
        conn.execute("drop schema public cascade")
        conn.execute("create schema public")
        conn.execute((REPO_ROOT / "db" / "schema.sql").read_text(encoding="utf-8"))
        conn.execute("insert into funder (funder_id, name) values ('ANR', 'ANR')")
        cnrs = [{"raw_name": "CNRS", "role": "partenaire", "rnsr": "200919203N"},
                {"raw_name": "CNRS", "role": "partenaire", "rnsr": "201722532X"}]
        s01 = _write(tmp_path, "S01", [_rec("S01", "ANR-21-CE19-0004", title="Titre scanR", acronym="SCAN",
                                            participants=[cnrs[0]])])
        s09 = _write(tmp_path, "S09", [_rec("S09", "ANR-21-CE19-0004", title="Titre ANR", participants=cnrs)])
        load.load(conn, "S01", *s01)
        stats = load.load(conn, "S09", *s09)
        assert stats["projets_mis_a_jour"] == 1
        row = conn.execute("select title, acronym, primary_source, source_rank from project").fetchone()
        assert row == ("Titre ANR", "SCAN", "S09", 1)           # S09 l'emporte, l'acronyme scanR comble un vide
        assert conn.execute("select count(*) from participation").fetchone()[0] == 2   # homonymes distincts
        assert conn.execute("select n_sources from mart_participation_sources order by n_sources desc "
                            "limit 1").fetchone()[0] == 2
        load.load(conn, "S01", *s01)                             # rechargement d'une source moins prioritaire
        assert conn.execute("select title from project").fetchone()[0] == "Titre ANR"
        s09b = _write(tmp_path / "b", "S09", [_rec("S09", "ANR-21-CE19-0004", title="Titre ANR v2",
                                                   participants=cnrs[:1])])
        stats = load.load(conn, "S09", *s09b)
        assert conn.execute("select title from project").fetchone()[0] == "Titre ANR v2"
        assert stats["participations_retirees"] == 1           # le second partenaire n'est plus porté par aucune source
        assert conn.execute("select count(*) from ingestion_run where status = 'success'").fetchone()[0] == 4


def test_archive_drops_personal_columns_and_names_by_source(tmp_path):
    from rpf.archive import archive_dir

    raw = tmp_path / "raw" / "S09" / "2026-12-15"
    raw.mkdir(parents=True)
    (raw / "x-partenaires.csv").write_text(
        "Projet.Code_Decision;Projet.Partenaire.Responsable_scientifique.Nom;Projet.Partenaire.Nom_organisme\n"
        "ANR-1;Dupont;CNRS\n", encoding="utf-8")
    (raw / "y.parquet").write_bytes(b"PAR1")
    entries = archive_dir(tmp_path / "raw", tmp_path / "out")
    by_name = {e["archive"]: e for e in entries}
    assert set(by_name) == {"S09-x-partenaires.csv.gz", "S09-y.parquet"}
    text = gzip.open(tmp_path / "out" / "S09-x-partenaires.csv.gz", "rt").read()
    assert "Dupont" not in text and "Responsable" not in text and "CNRS" in text
    assert by_name["S09-x-partenaires.csv.gz"]["colonnes_retirees"] == [
        "Projet.Partenaire.Responsable_scientifique.Nom"]


def test_prepare_keeps_eu_projects_with_a_french_participant():
    recs = [{"source_id": "S28", "source_record_id": str(i), "funder_id": "EC", "grant_id_raw": str(100000 + i),
             "participants": [{"raw_name": "X", "role": "partenaire", "country": c}]}
            for i, c in enumerate(["France", "Allemagne"])]
    projects, _, _, stats = load.prepare(recs, "S28")
    assert [p[0] for p in projects] == ["EC:100000"] and stats["projets_ue_sans_participant_en_france"] == 1
    assert len(load.prepare(recs, "S28", france_only=False)[0]) == 2
