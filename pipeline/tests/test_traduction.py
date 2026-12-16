"""Traduction des libellés de thèmes (D-34, rpf.traduction et rpf.llm), sans appel réseau : faux client."""
import json

from rpf import llm, traduction

THEMES = [
    {"topic_id": "T1", "label": "Botany and Plant Ecology Studies", "field": "Agricultural and Biological Sciences"},
    {"topic_id": "T2", "label": "Quantum Computing Algorithms", "field": "Computer Science"},
    {"topic_id": "T3", "label": "RNA and protein synthesis mechanisms", "field": "Biochemistry"},
]


class Reponse:
    def __init__(self, statut, contenu=""):
        self.status_code = statut
        self._c = contenu

    def json(self):
        return {"choices": [{"message": {"content": self._c}}]}


class FauxClient:
    """Rend, lot par lot, les réponses prévues ; garde les corps envoyés."""

    def __init__(self, reponses):
        self.reponses = list(reponses)
        self.corps = []

    def post(self, chemin, json=None):
        assert chemin == "/chat/completions"
        self.corps.append(json)
        return self.reponses.pop(0)


def test_lire_json_dans_un_bloc_de_code():
    assert llm.lire_json('Voici :\n```json\n{"T1": "Botanique"}\n```') == {"T1": "Botanique"}


def test_valider_ecarte_les_traductions_douteuses():
    garde = traduction.valider(
        THEMES, {"T1": "botanique et écologie végétale.", "T2": "", "T3": "ligne 1\nligne 2", "T9": "intrus"}
    )
    assert garde == {"T1": "Botanique et écologie végétale"}


def test_traduire_par_lots_et_lot_en_echec_laisse_en_anglais(monkeypatch):
    monkeypatch.setattr(llm.time, "sleep", lambda s: None)
    lot1 = json.dumps({"T1": "Botanique et écologie végétale", "T2": "Algorithmes de calcul quantique"})
    client = FauxClient([Reponse(200, lot1), Reponse(500), Reponse(500), Reponse(500)])
    lignes = []
    fr = traduction.traduire(THEMES, "modele-essai", taille=2, client=client, journal=lignes.append)
    assert fr == {"T1": "Botanique et écologie végétale", "T2": "Algorithmes de calcul quantique"}
    assert any("Lot 2/2 écarté" in x for x in lignes)
    premier = client.corps[0]
    assert premier["model"] == "modele-essai" and premier["temperature"] == 0.1
    assert "T1" in premier["messages"][1]["content"] and "T3" not in premier["messages"][1]["content"]


def test_echantillon_csv():
    csv = traduction.echantillon(THEMES, {"T1": "Botanique"}, n=3)
    assert csv.splitlines()[0] == "topic_id;label;label_fr" and "(non traduit)" in csv


def test_cle_absente(monkeypatch):
    monkeypatch.delenv("ILAAS_API_KEY", raising=False)
    try:
        llm.modeles()
    except llm.ErreurLLM as exc:
        assert "ILAAS_API_KEY" in str(exc)
    else:
        raise AssertionError("ErreurLLM attendue")


def test_ecrire_en_base_et_reprise_apres_changement_de_libelle():
    """label_fr écrit ; une nouvelle taxonomie qui change le libellé efface la traduction devenue fausse."""
    import os
    from pathlib import Path

    import pytest

    db = os.environ.get("TEST_DATABASE_URL")
    if not db:
        pytest.skip("TEST_DATABASE_URL absent")
    import psycopg

    from rpf.topics import Theme
    from rpf.topics import ecrire as ecrire_themes

    schema = Path(__file__).resolve().parents[2] / "db" / "schema.sql"
    th = [Theme("T1", "Botany and Plant Ecology Studies", "", [], "Plant Science", "Agri", "Life"),
          Theme("T2", "Quantum Computing Algorithms", "", [], "AI", "Computer Science", "Physical")]
    with psycopg.connect(db, autocommit=True) as conn:
        conn.execute("drop schema public cascade")
        conn.execute("create schema public")
        conn.execute(schema.read_text(encoding="utf-8"))
        ecrire_themes(conn, th, {}, "e5")
        assert [t["topic_id"] for t in traduction.lire_themes(conn)] == ["T1", "T2"]
        assert traduction.ecrire(conn, {"T1": "Botanique", "T2": "Calcul quantique"}) == 2
        assert traduction.lire_themes(conn) == []
        th[1] = Theme("T2", "Quantum Algorithms", "", [], "AI", "Computer Science", "Physical")
        ecrire_themes(conn, th, {}, "e5")
        rows = dict(conn.execute("select topic_id, label_fr from topic").fetchall())
        assert rows == {"T1": "Botanique", "T2": None}
        n = conn.execute("select app_assistant_compter('x', 1), app_assistant_compter('x', 1)").fetchone()
        assert n == (1, 2)
