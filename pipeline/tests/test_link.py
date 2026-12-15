"""Rattachement des participations (M2.6) : identifiants exacts, D-21, contradictions, noms, idempotence."""
import json
import os

import pytest

from rpf.config import REPO_ROOT
from rpf.link import participations

DB = os.environ.get("TEST_DATABASE_URL")


def test_alias_table_rules():
    from rpf.link import aliases

    rows = {r["alias"]: r for r in aliases.load_aliases()}
    assert rows["universite paris saclay"]["code"] == "UPSACLAY"                  # EPE, pas la ComUE
    assert rows["universite de paris xi paris sud orsay"]["appellation_retenue"] == "Université Paris-Saclay"
    assert rows["cea saclay"]["nature"] == "centre_organisme_national_du_site"
    assert "etablissement public de paris saclay" not in rows and "cs" not in rows
    assert all(len(a) >= 3 for a in rows)


def test_national_org_ids_from_referential():
    ids = participations.national_org_ids()
    assert "siren:180089013" in ids and "siren:130026024" not in ids and len(ids) == 7


@pytest.mark.skipif(not DB, reason="TEST_DATABASE_URL absent")
def test_link_rules(monkeypatch):
    import psycopg

    # D-31 : OLD0001A, fermé, intégré à OLD0002B, lui-même intégré à C2N (201622200R) ; le SIREN du CNRS n'y change rien
    monkeypatch.setattr(participations, "load_successions", lambda: [
        {"rnsr": "OLD0001A", "successeur": "OLD0002B"}, {"rnsr": "OLD0002B", "successeur": "201622200R"}])

    with psycopg.connect(DB, autocommit=True) as conn:
        conn.execute("drop schema public cascade")
        conn.execute("create schema public")
        conn.execute((REPO_ROOT / "db" / "schema.sql").read_text(encoding="utf-8"))
        conn.execute("insert into funder (funder_id, name) values ('EC', 'EC')")
        conn.execute("insert into organization (org_id, kind, name, rnsr, siren, paysage_id) values "
                     "('rnsr:201622200R', 'structure_recherche', 'C2N', '201622200R', null, null), "
                     "('siren:130026024', 'institution_publique', 'Université Paris-Saclay', null, '130026024', "
                     "'G2qA7'), "
                     "('siren:130020746', 'institution_publique', 'Université Paris-Saclay', null, '130020746', "
                     "'dV766'), "
                     "('siren:180089013', 'institution_publique', 'Centre national de la recherche scientifique', "
                     "null, '180089013', 'n2X5f')")
        conn.execute("insert into project (project_id, funder_id, grant_id_norm) values ('EC:1', 'EC', '1')")
        rows = [
            ("rnsr:201622200R", {"S28": {"rnsr": "201622200R", "siren": "180089013"}}),   # labo : le RNSR l'emporte
            ("paysage:n2X5f", {"S28": {"paysage_id": "n2X5f", "siren": "180089013"}}),    # CNRS seul : D-21
            ("paysage:G2qA7", {"S01": {"paysage_id": "G2qA7"}}),                           # établissement du site
            ("siren:1", {"S28": {"paysage_id": "G2qA7"}, "S01": {"paysage_id": "dV766"}}),  # contradiction
            ("nom:universite paris saclay|orsay", {"S09": {"city": "Orsay"}}),            # alias : rattaché (V1)
            ("nom:cea saclay|gif sur yvette", {"S09": {}}),                                # centre national du site
            ("nom:societe x|paris", {"S09": {}}),                                           # rien
            ("rnsr:OLD0001A", {"S09": {"rnsr": "old0001a", "siren": "180089013"}}),        # D-31 : successeur
        ]
        for i, (key, ids) in enumerate(rows):
            conn.execute("insert into participation (project_id, participant_key, role, raw_name, raw_identifiers) "
                         "values ('EC:1', %s, 'partenaire', %s, %s)", (key, f"P{i}", json.dumps(ids)))
        conn.execute("update participation set org_id = 'siren:130026024', resolution_method = 'manuel' "
                     "where participant_key = 'nom:societe x|paris'")
        stats = participations.link(conn)
        got = dict(conn.execute("select participant_key, coalesce(org_id, '') || ' ' || "
                                "coalesce(resolution_method, '') from participation").fetchall())
        assert got["rnsr:201622200R"] == "rnsr:201622200R rnsr_exact"
        assert got["paysage:G2qA7"] == "siren:130026024 paysage_exact"
        assert got["paysage:n2X5f"].strip() == "" and got["siren:1"].strip() == ""
        assert got["nom:societe x|paris"] == "siren:130026024 manuel"            # manuel jamais modifié
        assert got["nom:universite paris saclay|orsay"] == "siren:130026024 alias_auto"   # dernière appellation
        assert got["nom:cea saclay|gif sur yvette"].strip() == ""
        assert got["rnsr:OLD0001A"] == "rnsr:201622200R rnsr_successeur"            # chaîne de deux successions
        assert stats["successions_chargees"] == 3
        assert stats["revue_par_motif"] == {"organisme_national_sans_laboratoire": 1,
                                            "identifiants_contradictoires": 1,
                                            "organisme_national_centre_du_site": 1}
        conf = conn.execute("select resolution_confidence from participation "
                            "where resolution_method = 'alias_auto'").fetchone()[0]
        assert float(conf) == 0.9
        again = participations.link(conn)
        assert again["rattachees"] == 0 and again["revue_ajoutee"] == 0
        conn.execute("update participation set raw_identifiers = '{\"S01\": {\"rnsr\": \"201622200R\"}}' "
                     "where participant_key = 'paysage:n2X5f'")
        third = participations.link(conn)                                         # un labo apparaît : revue close
        assert third["rattachees"] == 1 and third["revue_close"] == 1


@pytest.mark.skipif(not DB, reason="TEST_DATABASE_URL absent")
def test_link_fusion_d33():
    """D-33 : le laboratoire publié par la PCRI et par scanR ne compte qu'une fois, montant de la PCRI."""
    import psycopg

    with psycopg.connect(DB, autocommit=True) as conn:
        conn.execute("drop schema public cascade")
        conn.execute("create schema public")
        conn.execute((REPO_ROOT / "db" / "schema.sql").read_text(encoding="utf-8"))
        conn.execute("insert into funder (funder_id, name) values ('EC', 'EC')")
        conn.execute("insert into organization (org_id, kind, name, rnsr) values "
                     "('rnsr:201622200R', 'structure_recherche', 'C2N', '201622200R')")
        conn.execute("insert into project (project_id, funder_id, grant_id_norm) values ('EC:1', 'EC', '1')")
        lignes = [("pic:999", "coordinateur", 1000, "S28", {"S28": {"rnsr": "201622200R"}}),
                  ("rnsr:201622200R", "partenaire", 1000, "S01", {"S01": {"rnsr": "201622200R"}})]
        for key, role, montant, src, ids in lignes:
            pid = conn.execute("insert into participation (project_id, participant_key, role, raw_name, "
                               "raw_identifiers, funded_amount) values ('EC:1', %s, %s, 'C2N', %s, %s) "
                               "returning participation_id", (key, role, json.dumps(ids), montant)).fetchone()[0]
            conn.execute("insert into source_record (source_id, source_record_id, project_id, fetched_at, "
                         "payload_hash, payload_uri) values (%s, %s, 'EC:1', now(), 'h', 'repo://x')", (src, key))
            conn.execute("insert into participation_source values (%s, %s, %s)", (pid, src, key))
        stats = participations.link(conn)
        assert stats["fusions"] == 1
        gardee = conn.execute("select participant_key from participation where merged_into is null").fetchall()
        assert gardee == [("pic:999",)]
        again = participations.link(conn)
        assert again["fusions"] == 1 and again["fusions_precedentes"] == 1


@pytest.mark.skipif(not DB, reason="TEST_DATABASE_URL absent")
def test_link_montant_a_defaut_d33():
    """D-33 précisée : PIA sans montant ANR, montant scanR repris s'il ne dépasse pas l'aide totale."""
    import psycopg

    with psycopg.connect(DB, autocommit=True) as conn:
        conn.execute("drop schema public cascade")
        conn.execute("create schema public")
        conn.execute((REPO_ROOT / "db" / "schema.sql").read_text(encoding="utf-8"))
        conn.execute("insert into funder (funder_id, name) values ('ANR', 'ANR')")
        conn.execute("insert into organization (org_id, kind, name, rnsr) values "
                     "('rnsr:201622200R', 'structure_recherche', 'C2N', '201622200R')")
        conn.execute("insert into project (project_id, funder_id, grant_id_norm, funded_amount) values "
                     "('ANR:A', 'ANR', 'A', 1000), ('ANR:B', 'ANR', 'B', 1000)")
        for projet, montant_scanr in (("ANR:A", 300), ("ANR:B", 5000)):
            for key, montant, src in ((f"nom:c2n|{projet}", None, "S10"), ("rnsr:201622200R", montant_scanr, "S01")):
                ids = {src: {"rnsr": "201622200R"}}
                pid = conn.execute("insert into participation (project_id, participant_key, role, raw_name, "
                                   "raw_identifiers, funded_amount) values (%s, %s, 'partenaire', 'C2N', %s, %s) "
                                   "returning participation_id", (projet, key, json.dumps(ids), montant)).fetchone()[0]
                rec = f"{projet}|{src}"
                conn.execute("insert into source_record (source_id, source_record_id, project_id, fetched_at, "
                             "payload_hash, payload_uri) values (%s, %s, %s, now(), 'h', 'repo://x') "
                             "on conflict do nothing", (src, rec, projet))
                conn.execute("insert into participation_source values (%s, %s, %s)", (pid, src, rec))
        stats = participations.link(conn)
        assert stats["fusions"] == 2 and stats["montants_a_defaut"] == 1 and stats["montants_ecartes"] == 1
        got = conn.execute("select project_id, coalesce(funded_amount, complement_amount)::int, complement_source "
                           "from participation where merged_into is null order by 1").fetchall()
        assert got == [("ANR:A", 300, "S01"), ("ANR:B", None, None)]
