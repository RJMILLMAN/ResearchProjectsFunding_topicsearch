"""Thèmes des projets (D-32, rpf.topics) : textes, choix au seuil, lecture de la taxonomie."""
from rpf.topics import Projet, Theme, choisir, distribution, texte_projet, texte_theme, theme_depuis_json

T = {
    "id": "https://openalex.org/T12618",
    "display_name": "Botany and Plant Ecology Studies",
    "description": "This cluster covers plants.",
    "keywords": [{"display_name": "plant taxonomy"}, {"display_name": "Asteraceae"}],
    "subfield": {"display_name": "Plant Science"},
    "field": {"display_name": "Agricultural and Biological Sciences"},
    "domain": {"display_name": "Life Sciences"},
}


def test_theme_et_texte_comme_crisalid():
    t = theme_depuis_json(T)
    assert t.topic_id == "T12618" and t.keywords == ["plant taxonomy", "Asteraceae"] and t.domain == "Life Sciences"
    assert texte_theme(t) == (
        "Botany and Plant Ecology Studies. This cluster covers plants. Keywords: plant taxonomy, Asteraceae. "
        "Plant Science > Agricultural and Biological Sciences > Life Sciences"
    )


def test_texte_projet_et_longueur_minimale():
    p = Projet("ANR:1", "Écologie des orchidées", "Orchid ecology", "Résumé du projet.", ["orchidées"])
    assert texte_projet(p) == "Écologie des orchidées / Orchid ecology. orchidées. Résumé du projet."
    assert texte_projet(Projet("ANR:2", "Court", None, None)) is None


def test_choisir_au_seuil_et_au_plus_trois():
    scores = [("T1", 0.91), ("T2", 0.88), ("T3", 0.86), ("T4", 0.85), ("T5", 0.70)]
    assert choisir(scores, 0.85, 3) == [("T1", 0.91, 1), ("T2", 0.88, 2), ("T3", 0.86, 3)]
    assert choisir(scores, 0.95, 3) == []  # rien « au plus probable » sous le seuil


def test_distribution():
    d = distribution({str(i): [("T", 0.70 + i / 100)] for i in range(21)})
    assert d["projets"] == 21 and d["min"] == 0.7 and d["max"] == 0.9 and d["mediane"] == 0.8


def test_dataclass_theme_minimal():
    assert Theme("T1", "a", "", [], "", "", "").label == "a"


def test_ecrire_en_base():
    """Écriture de la taxonomie et des thèmes retenus ; une seconde écriture remplace la précédente."""
    import os
    from pathlib import Path

    import pytest

    db = os.environ.get("TEST_DATABASE_URL")
    if not db:
        pytest.skip("TEST_DATABASE_URL absent")
    import psycopg

    from rpf.topics import ecrire

    schema = Path(__file__).resolve().parents[2] / "db" / "schema.sql"
    themes = [theme_depuis_json(T), theme_depuis_json({**T, "id": "https://openalex.org/T2", "display_name": "Other"})]
    with psycopg.connect(db, autocommit=True) as conn:
        conn.execute("drop schema public cascade")
        conn.execute("create schema public")
        conn.execute(schema.read_text(encoding="utf-8"))
        conn.execute("insert into funder (funder_id, name) values ('ANR', 'ANR')")
        conn.execute("insert into project (project_id, funder_id, grant_id_norm) values ('ANR:1', 'ANR', '1')")
        s = ecrire(conn, themes, {"ANR:1": [("T12618", 0.91, 1), ("T2", 0.88, 2)]}, "e5|seuil=0.85|max=3")
        assert s == {"themes": 2, "liens": 2, "projets_classes": 1, "liens_precedents": 0}
        s = ecrire(conn, themes, {"ANR:1": [("T2", 0.9, 1)]}, "e5|seuil=0.89|max=3")
        assert s["liens"] == 1 and s["liens_precedents"] == 2
        row = conn.execute("select subfield, domain from topic where topic_id = 'T12618'").fetchone()
        assert row == ("Plant Science", "Life Sciences")
