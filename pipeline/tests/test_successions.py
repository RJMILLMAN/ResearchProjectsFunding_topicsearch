"""Successions de structures du RNSR (D-31) : lecture de l'export et chaînes de successeurs."""
import pytest

from rpf.link import successions

EXPORT = ("﻿numero_national_de_structure;libelle;etat;numero_de_structure_successeur;code_de_type_de_succession;"
          "type_de_succession;annee_de_succession\n"
          "198419310N;LABORATOIRE DE PHOTONIQUE ET DE NANOSTRUCTURES;Inactive;201622200R;I;intégration;2017\n"
          "199812947L;Institut d'électronique fondamentale;Inactive;201622200r;I;intégration;2017\n"
          "201622200R;Centre de Nanosciences et de Nanotechnologies;Active;;;;\n"
          "A;Boucle;Inactive;B;F;fusion;2010\nB;Boucle;Inactive;A;F;fusion;2011\n")


def test_lecture_export():
    rows = successions.from_export(EXPORT)
    assert [r["rnsr"] for r in rows] == ["198419310N", "199812947L", "A", "B"]
    assert rows[1]["successeur"] == "201622200R" and rows[0]["type_de_succession"] == "intégration"
    with pytest.raises(ValueError, match="colonne"):
        successions.from_export("a;b\n1;2\n")


def test_chaines_et_boucles():
    rows = [{"rnsr": "X", "successeur": "Y"}, {"rnsr": "Y", "successeur": "Z"}, {"rnsr": "A", "successeur": "B"},
            {"rnsr": "B", "successeur": "A"}]
    d = successions.descendants(rows)
    assert ("X", "Z", 2) in d and ("X", "Y", 1) in d
    assert ("A", "B", 1) in d and not any(x == ("A", "A", 2) for x in d)   # une boucle s'arrête


def test_plusieurs_successeurs_non_suivis():
    rows = [{"rnsr": "S", "successeur": "T1;T2"}, {"rnsr": "R", "successeur": "U;U"}]
    d = successions.descendants(rows)
    assert ("R", "U", 1) in d and not any(x[0] == "S" for x in d)
    assert [r["rnsr"] for r in successions.ambigues(rows)] == ["S"]
