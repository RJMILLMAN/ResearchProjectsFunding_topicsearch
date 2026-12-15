"""Rapport de couverture (M2.7) : requête handicap (D-17), motif des laboratoires pilotes, rapport complet."""
import os

import pytest

from rpf import rapport
from rpf.config import REPO_ROOT
from rpf.themes import load_query

DB = os.environ.get("TEST_DATABASE_URL")


def test_requete_handicap_regles():
    q = load_query("handicap")
    assert rapport.appliquer(q, "Handicap et société", "", "").confiance == "haute"
    assert rapport.appliquer(q, "Robotique", "disability", "").confiance == "haute"            # mots-clés
    c = rapport.appliquer(q, "Robotique", "", "Designed for people with disabilities at home.")
    assert c.confiance == "faible" and c.blocs_resume == {"B1"}
    assert rapport.appliquer(q, "Handicapping codes", "", "").confiance is None               # mot entier


def test_motif_laboratoire():
    m = rapport.motif_laboratoire("Laboratoire des Sciences du Climat et de l'Environnement UMR 8212", "LSCE")
    assert m.search(rapport._norm("Laboratoire des sciences du climat et de l’environnement"))
    assert m.search(rapport._norm("CEA/LSCE")) and not m.search(rapport._norm("LSCEX"))


@pytest.mark.skipif(not DB, reason="TEST_DATABASE_URL absent")
def test_rapport_complet(monkeypatch):
    import psycopg

    monkeypatch.setattr(rapport, "PILOTES", ("rnsr:201622200R",))
    with psycopg.connect(DB, autocommit=True) as conn:
        conn.execute("drop schema public cascade")
        conn.execute("create schema public")
        conn.execute((REPO_ROOT / "db" / "schema.sql").read_text(encoding="utf-8"))
        conn.execute("insert into funder (funder_id, name) values ('ANR', 'ANR')")
        conn.execute("insert into organization (org_id, kind, name, acronym, rnsr) values ('rnsr:201622200R', "
                     "'structure_recherche', 'Centre de Nanosciences et de Nanotechnologies', 'C2N', '201622200R')")
        conn.execute("insert into establishment (establishment_code, name) values ('UPSACLAY', 'UPS')")
        conn.execute("insert into perimeter_scale values ('UPSACLAY', 'GE', 'GE', 1), ('UPSACLAY', 'LABO', 'Labo', 2)")
        conn.execute("insert into perimeter_node values ('UPSACLAY', 'GE-X', 'GE', 'GE X', null), "
                     "('UPSACLAY', 'LABO-201622200R', 'LABO', 'C2N', null)")
        conn.execute("insert into org_perimeter (establishment_code, org_id, node_code, assigned_by) values "
                     "('UPSACLAY', 'rnsr:201622200R', 'GE-X', 't'), ('UPSACLAY', 'rnsr:201622200R', "
                     "'LABO-201622200R', 't')")
        conn.execute("insert into project (project_id, funder_id, grant_id_norm, title, call_year) values "
                     "('ANR:1', 'ANR', '1', 'Handicap et nanosciences', 2023), ('ANR:2', 'ANR', '2', 'Optique', 2014)")
        conn.execute("insert into participation (project_id, org_id, raw_name, participant_key, role, "
                     "resolution_method) values ('ANR:1', 'rnsr:201622200R', 'C2N', 'rnsr:201622200R', "
                     "'coordinateur', 'rnsr_exact'), ('ANR:2', null, 'Centre de nanosciences et de "
                     "nanotechnologies (C2N)', 'nom:c2n', 'partenaire', null)")
        # D-33 : montant à défaut repris de scanR (la base renvoie un Decimal)
        conn.execute("update participation set complement_amount = 1234567.5, complement_source = 'S01' "
                     "where project_id = 'ANR:1'")
        m = rapport.mesurer(conn)
        assert m["perimetre"][0] == 1
        p = m["pilotes"][0]
        assert p["rattachees"] == 1 and p["nom_sans_rattachement"] == 1 and p["taux"] == 0.5
        assert [x["project_id"] for x in m["handicap"]["projets"]] == ["ANR:1"]
        texte = rapport.rendre(m, "15/12/2026")
        assert "non atteint" in texte and "## 4. Thème handicap" in texte
        assert "dont 1 du périmètre pour 1 M€" in texte
