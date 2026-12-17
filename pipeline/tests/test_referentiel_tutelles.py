"""Périmètres par tutelles (révision de D-41, 17/12/2026), sur des lignes fictives.

Le fichier de classement réel est interne à l'établissement et n'est pas versé au dépôt : ces tests n'en reprennent
aucune ligne.
"""
import pytest

from rpf import config
from rpf.link import institutions
from rpf.link import referentiel_tutelles as tut

CONF = config.perimeters_tutelles()


def ligne(rnsr, perimetre, entites="", faculte="", sigle="X"):
    return {"rnsr": rnsr, "sigle": sigle, "perimetre": perimetre, "entites": entites, "faculte": faculte,
            "origine": "RNSR"}


def test_configuration_coherente():
    noeuds = {n["code"]: n for n in tut.noeuds_config(CONF)}
    # Chaque nœud de détail a pour parent un périmètre ; chaque institution renvoie vers des nœuds connus
    for code in list(CONF["entites"].values()) + list(CONF["facultes"].values()):
        assert noeuds[code]["parent"] in CONF["perimetres"].values()
    codes = {i["code"] for i in institutions.load()["institutions"]}
    for inst, ns in CONF["institutions"].items():
        assert inst in codes
        assert set(ns) <= set(noeuds)


def test_un_seul_perimetre_et_noeuds_de_detail():
    labs, stats = tut.laboratoires([
        ligne("200000001A", "PE", faculte="Faculté des Sciences"),
        ligne("200000002B", "PE"),
        ligne("200000003C", "ORG", "CEA|CNRS"),
        ligne("200000004D", "ETAB", "CentraleSupélec|ENS Paris-Saclay"),
        ligne("200000005E", "UA", "UVSQ"),
        ligne("200000006F", ""),
    ], CONF)
    par = {lab.rnsr: lab.nodes for lab in labs}
    assert par["200000001A"] == ("LABO-200000001A", "GE-PERIMETRE-COMPOSANTES", "PE-FAC-SCIENCES")
    assert par["200000002B"] == ("LABO-200000002B", "GE-PERIMETRE-COMPOSANTES")
    assert par["200000003C"] == ("LABO-200000003C", "GE-ORGANISMES-PARTENAIRES", "ORG-CEA", "ORG-CNRS")
    assert par["200000004D"][1:] == ("GE-ETABLISSEMENTS-COMPOSANTES", "ETAB-CENTRALESUPELEC", "ETAB-ENS-PARIS-SACLAY")
    assert par["200000005E"][1:] == ("UA-UNIVERSITES-ASSOCIEES", "UA-UVSQ")
    assert stats["non_charges"] == 1 and "200000006F" not in par


@pytest.mark.parametrize("row, message", [
    (ligne("200000001A", "ORG", "IRD"), "inconnu"),
    (ligne("200000001A", "ORG", "CentraleSupélec"), "n'appartient pas"),
    (ligne("200000001A", "ORG"), "aucun établissement"),
    (ligne("200000001A", "PE", "CNRS"), "par faculté"),
    (ligne("200000001A", "ETAB", "IOGS", faculte="Faculté des Sciences"), "faculté hors"),
    (ligne("200000001A", "GE"), "Périmètre inconnu"),
    (ligne("1234", "PE"), "RNSR invalide"),
])
def test_valeur_inconnue_ou_incoherente_arrete_la_generation(row, message):
    with pytest.raises(ValueError, match=message):
        tut.laboratoires([row], CONF)


def test_rnsr_en_double_refuse():
    with pytest.raises(ValueError, match="double"):
        tut.laboratoires([ligne("200000001A", "PE"), ligne("200000001A", "ORG", "CEA")], CONF)


def test_script_remplace_tout_le_perimetre():
    labs, _ = tut.laboratoires([ligne("200212770B", "ETAB", "ENS Paris-Saclay", sigle="LBPA"),
                                ligne("202023496G", "PE", sigle="CEPS")], CONF)
    sql = tut.build_sql(labs, CONF, institutions.load())
    assert sql.startswith("delete from org_perimeter where establishment_code = 'UPSACLAY'")
    assert "delete from perimeter_scale" in sql and "TUT:2026-12-17:successeur" in sql
    # Pas de point-virgule dans les données (découpage du script de migration)
    assert sql.count(";") == len(sql.split(";\n\n"))


def test_successeur_sans_predecesseur_refuse():
    labs, _ = tut.laboratoires([ligne("202023496G", "PE", sigle="CEPS")], CONF)
    with pytest.raises(ValueError, match="hors du périmètre"):
        tut.build_sql(labs, CONF, institutions.load())
