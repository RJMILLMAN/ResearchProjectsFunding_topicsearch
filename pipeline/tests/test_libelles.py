"""Libellés lisibles des dispositifs (D-29) : règle AAPG, table sourcée, lexique S61, application au seul script SQL."""
import pytest

from rpf.link import instruments, libelles


@pytest.fixture(scope="module")
def seed():
    return instruments.load_seed()


def test_regle_aapg(seed):
    rows = {r["instrument_id"]: r for r in libelles.regle_aapg(seed)}
    assert rows["ANR:DGDS/AAPG2022"]["libelle"] == "Appel à projets générique 2022"
    assert all(r["methode"] == "regle_aapg" for r in rows.values())
    assert "ANR:DGDS/ASTRID" not in rows


def test_table_sourcee_toutes_sourcees(seed):
    rows = libelles.table_sourcee(seed)
    assert rows and all(r["source"].startswith("https://") for r in rows)
    assert {r["instrument_id"] for r in rows} <= {r["instrument_id"] for r in seed}


def test_s61_colonnes_reconnues_par_leur_nom(seed):
    pia = [r for r in seed if r["parent_id"] == "ANR:PIA"][:2]
    texte = "\ufefftype_d_action;action_nom_long;action_nom;cd_action_historique\n" + "".join(
        f"Recherche;Long {r['label']};Action {r['label']};{r['label'].lower()}\n" for r in pia
    ) + "Recherche;X;Inconnue;ZZZZ\n"
    rows, stats = libelles.from_s61(texte, seed)
    assert stats["codes_rapproches"] == 2 and stats["actions_s61"] == 3
    assert rows[0]["libelle"] == f"Action {pia[0]['label']} ({pia[0]['label']})"
    with pytest.raises(ValueError, match="colonnes"):
        libelles.from_s61("a;b\n1;2\n", seed)


def test_application_au_script_seulement(seed):
    table = {r["instrument_id"]: r for r in libelles.build(seed)}
    appliques = {r["instrument_id"]: r for r in libelles.apply(seed, table)}
    r = appliques["ANR:DGDS/AAPG2022"]
    assert r["label"] == "Appel à projets générique 2022" and r["code"] == "DGDS/AAPG2022"
    # le référentiel des connecteurs garde le code brut : la résolution des dispositifs n'en dépend pas
    assert instruments.resolve_code(seed, "ANR:DGDS", "AAPG2022") == "ANR:DGDS/AAPG2022"


def test_table_versionnee_a_jour(seed):
    versionnee = libelles.load()
    attendue = {r["instrument_id"]: r for r in libelles.build(seed, None, versionnee)}
    assert versionnee == attendue, "python -m rpf.cli referentiel libelles : table à régénérer"
