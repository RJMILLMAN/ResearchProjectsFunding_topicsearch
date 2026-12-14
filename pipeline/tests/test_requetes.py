"""Requête thématique « handicap » (D-17) : structure et empreinte figées."""
from rpf import config
from rpf.themes import load_query

HANDICAP_FINGERPRINT = "89c64d39027eb1701a5102dbd534bda0d24018b1e54d7631cd17242e069badc9"


def test_handicap_query_structure():
    q = load_query("handicap")
    assert [b.code for b in q.blocks] == ["B1", "B2", "B3", "B4", "B5", "B6", "C2"]
    assert {b.circle for b in q.blocks[:6]} == {"C1"} and q.blocks[6].circle == "C2"
    for b in q.blocks:
        assert b.title_terms and b.abstract_terms
        assert len(set(b.title_terms)) == len(b.title_terms)
        assert len(set(b.abstract_terms)) == len(b.abstract_terms)


def test_handicap_query_is_frozen():
    # Toute modification des termes exige une décision journalisée et la mise à jour de cette empreinte.
    assert load_query("handicap").fingerprint() == HANDICAP_FINGERPRINT


def test_handicap_definition_source_is_catalogued():
    assert config.source(load_query("handicap").definition_source)["urls"]
