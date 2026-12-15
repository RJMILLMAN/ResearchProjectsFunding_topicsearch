"""Rattachement des participations (M2.6) : identifiants exacts, D-21, contradictions, noms, idempotence."""
import json
import os

import pytest

from rpf.config import REPO_ROOT
from rpf.link import participations

DB = os.environ.get("TEST_DATABASE_URL")


def test_national_org_ids_from_referential():
    ids = participations.national_org_ids()
    assert "siren:180089013" in ids and "siren:130026024" not in ids and len(ids) == 7


@pytest.mark.skipif(not DB, reason="TEST_DATABASE_URL absent")
def test_link_rules():
    import psycopg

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
            ("nom:universite paris saclay|orsay", {"S09": {"city": "Orsay"}}),            # nom seul : proposé
            ("nom:societe x|paris", {"S09": {}}),                                           # rien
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
        assert stats["revue_par_motif"] == {"organisme_national_sans_laboratoire": 1,
                                            "identifiants_contradictoires": 1,
                                            "nom_identique_etablissement_du_site": 1}
        cand = conn.execute("select ref->>'org_candidat' from review_queue "
                            "where ref->>'motif' = 'nom_identique_etablissement_du_site'").fetchone()[0]
        assert cand == "siren:130020746 | siren:130026024"
        again = participations.link(conn)
        assert again["rattachees"] == 0 and again["revue_ajoutee"] == 0
        conn.execute("update participation set raw_identifiers = '{\"S01\": {\"rnsr\": \"201622200R\"}}' "
                     "where participant_key = 'paysage:n2X5f'")
        third = participations.link(conn)                                         # un labo apparaît : revue close
        assert third["rattachees"] == 1 and third["revue_close"] == 1
