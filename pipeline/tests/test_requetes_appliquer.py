"""Projets des requêtes thématiques versionnées écrits en base (M3.7) : même résultat que le rapport de couverture."""
import os

import pytest

from rpf import requetes
from rpf.rapport import _motif, _terme, appliquer
from rpf.themes import load_query

DB = os.environ.get("TEST_DATABASE_URL")

TEXTES = [
    "Sport et HANDICAP en milieu scolaire",
    "handicapping effects of noise",           # mot entier seulement
    "Children with disabilities and autism",
    "Paralysie cérébrale : rééducation",
    "attention-deficit/hyperactivity disorder",
    "Les personnes handicapées au travail",
    "spectre de l'autisme",
    "",
]


def test_motif_par_bloc_equivaut_a_la_recherche_terme_par_terme():
    q = load_query("handicap")
    for b in q.blocks:
        for termes in (b.title_terms, b.abstract_terms):
            m = _motif(tuple(termes))
            for t in TEXTES:
                attendu = any(_terme(x).search(t) for x in termes)
                assert bool(m and m.search(t)) == attendu, (b.code, t)


def test_confiance_haute_et_faible():
    q = load_query("handicap")
    assert appliquer(q, "Inclusion scolaire et handicap", "", "").confiance == "haute"
    assert appliquer(q, "Étude de cohorte", "", "Suivi des personnes handicapées").confiance == "faible"
    assert appliquer(q, "Étude de cohorte", "", "handicapping effects").confiance is None


class FausseBase:
    def execute(self, sql, params=None):
        class R:
            def fetchall(self_inner):
                return [("P1", "Handicap et emploi", "", ""), ("P2", "Climat", "", "people with disabilities"),
                        ("P3", "Climat", "", "")]
        return R()


def test_calculer():
    assert requetes.calculer(FausseBase(), "handicap") == [("P1", "haute", ["B1"]), ("P2", "faible", ["B1"])]
    assert "handicap" in requetes.codes()


@pytest.mark.skipif(not DB, reason="TEST_DATABASE_URL absent")
def test_ecrire_remplace_la_requete_en_une_transaction(monkeypatch):
    import psycopg

    from rpf.config import REPO_ROOT

    with psycopg.connect(DB, autocommit=True) as conn:
        conn.execute("drop schema public cascade")
        conn.execute("create schema public")
        conn.execute((REPO_ROOT / "db" / "schema.sql").read_text(encoding="utf-8"))
        conn.execute("insert into funder (funder_id, name) values ('ANR', 'ANR')")
        conn.execute("insert into project (project_id, funder_id, grant_id_norm, title) values "
                     "('ANR:A', 'ANR', 'A', 'Handicap et emploi'), ('ANR:B', 'ANR', 'B', 'Climat')")
    lignes = [("ANR:A", "haute", ["B1"])]
    monkeypatch.setattr(requetes, "calculer", lambda conn, code: lignes)
    with psycopg.connect(DB) as conn:
        r = requetes.ecrire(conn, "handicap")
        assert (r["projets"], r["confiance_haute"], r["lignes_remplacees"]) == (1, 1, 0)
        lignes = [("ANR:B", "faible", ["C2"])]
        r = requetes.ecrire(conn, "handicap")
        assert r["lignes_remplacees"] == 1
        rows = conn.execute("select project_id, confidence, blocks, query_fingerprint "
                            "from project_thematic_match").fetchall()
    assert rows == [("ANR:B", "faible", ["C2"], load_query("handicap").fingerprint())]
