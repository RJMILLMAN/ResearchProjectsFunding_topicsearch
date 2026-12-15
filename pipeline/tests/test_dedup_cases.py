"""Jeu de test figé du dédoublonnage (M2.5) : cas réels du lot 1, chargés dans l'ordre de l'ingestion.

Demande TEST_DATABASE_URL (service PostgreSQL de la CI) ; sinon le test est sauté. Toute évolution des règles qui
change ces résultats doit être justifiée et consignée au journal.
"""
import gzip
import json
import os
from pathlib import Path

import pytest

from rpf import load
from rpf.config import REPO_ROOT
from rpf.dedup import probable
from rpf.link import instruments

DB = os.environ.get("TEST_DATABASE_URL")
CASES = json.loads((Path(__file__).parent / "fixtures" / "dedup_cas_reels.json").read_text(encoding="utf-8"))


def _write(tmp_path: Path, source: str, records: list[dict]) -> tuple[Path, Path]:
    staging, raw = tmp_path / "stg" / source / "d", tmp_path / "raw" / source / "d"
    staging.mkdir(parents=True)
    raw.mkdir(parents=True)
    with gzip.open(staging / "projects.jsonl.gz", "wt", encoding="utf-8") as f:
        f.write("\n".join(json.dumps(r) for r in records))
    (raw / "manifest.json").write_text(json.dumps({"fetched_at": "2026-12-15T09:00:00+00:00",
                                                  "files": {"projets": {"name": "p.csv"}}}))
    return staging, raw


@pytest.mark.skipif(not DB, reason="TEST_DATABASE_URL absent")
def test_real_cases_are_deduplicated_as_frozen(tmp_path):
    import psycopg

    with psycopg.connect(DB, autocommit=True) as conn:
        conn.execute("drop schema public cascade")
        conn.execute("create schema public")
        conn.execute((REPO_ROOT / "db" / "schema.sql").read_text(encoding="utf-8"))
        conn.execute("insert into funder (funder_id, name) values ('ANR', 'ANR'), ('EC', 'Commission européenne')")
        with conn.transaction():                                  # référentiel des dispositifs (clés étrangères)
            for statement in instruments.build_sql(instruments.load_seed()):
                conn.execute(statement)
        for source in ("S09", "S10", "S29", "S30", "S01"):
            load.load(conn, source, *_write(tmp_path, source, CASES["sources"][source]), france_only=False)
        c = CASES["cas"]
        rows = dict(conn.execute("select project_id, primary_source from project").fetchall())
        assert len(rows) == 6                                     # 10 enregistrements, 6 projets
        assert rows[f"ANR:{c['anr_s09_s01']}"] == "S09"
        assert rows[f"ANR:{c['pia_s10_s01']}"] == "S10"
        assert rows[f"EC:{c['erc_s29_s30_s01']}"] == "S29"
        n_src = dict(conn.execute(
            "select project_id, count(distinct source_id) from source_record group by 1").fetchall())
        assert n_src[f"EC:{c['erc_s29_s30_s01']}"] == 3 and n_src[f"ANR:{c['anr_s09_s01']}"] == 2
        assert probable.detect(conn) == {"groupes": 1, "ajoutes": 1}
        assert probable.detect(conn) == {"groupes": 1, "ajoutes": 0}  # idempotent
        ref = conn.execute("select ref from review_queue where kind = 'doublon_probable'").fetchone()[0]
        assert ref["projets"] == [f"ANR:{x}" for x in c["doublon_probable"]]
        homo = conn.execute("select count(*) from participation where project_id = %s",
                            (f"ANR:{c['homonymes_s09']}",)).fetchone()[0]
        assert homo == 3                                          # deux INSERM sans RNSR, même ville : réunis
