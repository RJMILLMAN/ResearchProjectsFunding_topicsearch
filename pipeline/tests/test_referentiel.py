import pytest

from rpf import config
from rpf.link import referentiel as ref

UVSQ = "Université de Versailles Saint-Quentin-en-Yvelines"
EPE_ASSOC = "Université Paris-Saclay (EPE, associée, 2020-)"


def row(**kw):
    base = {"rnsr": "201521272L", "libelle_court": "LAB", "libelle_rnsr": "Labo fictif", "type_rnsr": "Unité mixte",
            "tutelles_perimetre": "", "validation_direv_2026_11_19": ""}
    base.update(kw)
    return base


def test_parse_tutelles_with_and_without_date():
    ts = ref.parse_tutelles("Université Paris-Saclay (EPE, principale) | CNRS (organisme, associée, 1998-)")
    assert ts[0] == ref.Tutelle("Université Paris-Saclay", "EPE", "principale", None)
    assert ts[1].since == "1998" and ts[1].nature == "organisme"


def test_parse_tutelles_rejects_unknown_format():
    with pytest.raises(ValueError):
        ref.parse_tutelles("CNRS associée")


def test_umr_uvsq_with_organism():
    a = ref.assign(row(tutelles_perimetre=f"{UVSQ} (UNIV, principale, 2015-) | Inserm (organisme, associée, 2015-)"))
    assert a.nodes == ["LABO-201521272L", "GE-UMR-UVSQ-UEVE"] and not a.reviews


def test_epe_and_etab_composante():
    a = ref.assign(row(type_rnsr="Unité propre",
                       tutelles_perimetre=f"AgroParisTech (GE, principale, 2019-) | {EPE_ASSOC}"))
    assert a.nodes == ["LABO-201521272L", "GE-COMPOSANTES-PE", "GE-ETAB-COMPOSANTES", "ETAB-AGROPARISTECH"]


def test_unite_propre_organisme_only():
    a = ref.assign(row(type_rnsr="Unité propre", tutelles_perimetre="CEA (organisme, principale, 2017-)"))
    assert a.nodes == ["LABO-201521272L", "GE-UNITES-PROPRES-ORGANISMES"]


def test_no_tutelle_goes_to_review_never_guessed():
    a = ref.assign(row(type_rnsr="Unité propre"))
    assert a.nodes == ["LABO-201521272L"]
    assert a.reviews and a.reviews[0].startswith("Aucune tutelle")


def test_university_unite_propre_without_organism_is_ge():
    evry = "Université d'Évry Val-d'Essonne (UNIV, principale, 2010-)"
    a = ref.assign(row(type_rnsr="Unité propre", tutelles_perimetre=evry))
    assert a.nodes == ["LABO-201521272L", "GE-UNITES-UVSQ-UEVE"] and not a.reviews


def test_internal_team_of_organism_is_unite_propre():
    a = ref.assign(row(type_rnsr="Equipe interne", tutelles_perimetre="CEA (organisme, principale, 2022-)"))
    assert a.nodes == ["LABO-201521272L", "GE-UNITES-PROPRES-ORGANISMES"]


def test_rnsr_complement_fills_missing_tutelles_and_ignores_partners(tmp_path):
    f = tmp_path / "complement.csv"
    f.write_text(
        "rnsr,sigle,type_de_structure,sigle_tutelle,nature_tutelle,type_tutelle,date_lecture\n"
        "201521272L,LAB,Unité propre,INRAE,EPST,TUTE,2026-12-09\n"
        "201521272L,LAB,Unité propre,U PARIS-SACLAY,UNIV,PART,2026-12-09\n"
        "200012345X,EQ,Unité propre,INRIA,EPST,TUTE,2026-12-09\n"
        "200012345X,EQ,Unité propre,U PARIS-SACLAY,UNIV,TUTE,2026-12-09\n"
        "200012345X,EQ,Unité propre,Int Gust ROUSSY,FONDATION,TUTE,2026-12-09\n",
        encoding="utf-8",
    )
    comp = ref.load_rnsr_complement(f)
    a = ref.assign(row(type_rnsr="Unité propre"), comp)
    assert a.nodes == ["LABO-201521272L", "GE-UNITES-PROPRES-ORGANISMES"] and a.source == ref.RNSR_REF
    b = ref.assign(row(rnsr="200012345X", type_rnsr="Unité propre"), comp)
    assert b.nodes == ["LABO-200012345X", "GE-COMPOSANTES-PE"] and not b.reviews


def test_s56_tutelles_take_precedence_over_complement(tmp_path):
    f = tmp_path / "complement.csv"
    f.write_text("rnsr,sigle,type_de_structure,sigle_tutelle,nature_tutelle,type_tutelle,date_lecture\n"
                 "201521272L,LAB,Unité propre,INRAE,EPST,TUTE,2026-12-09\n", encoding="utf-8")
    tut = f"CNRS (organisme, principale, 2020-) | {EPE_ASSOC}"
    a = ref.assign(row(tutelles_perimetre=tut), ref.load_rnsr_complement(f))
    assert a.source == ref.SOURCE_REF and "GE-COMPOSANTES-PE" in a.nodes


def test_university_mixed_unit_without_organism_is_kept_with_review():
    a = ref.assign(row(tutelles_perimetre=f"{UVSQ} (UNIV, principale, 2020-)"))
    assert a.nodes == ["LABO-201521272L", "GE-UMR-UVSQ-UEVE"] and a.reviews == [ref.REASON_KEPT]


def test_mixed_unit_between_organisms_is_ge():
    a = ref.assign(row(tutelles_perimetre="CEA (organisme, principale, 2020-) | CNRS (organisme, associée, 2020-)"))
    assert a.nodes == ["LABO-201521272L", "GE-UMR-ORGANISMES"] and not a.reviews


def test_invalid_rnsr_is_not_loaded():
    a = ref.assign(row(rnsr="A créer par le CEA"))
    assert not a.has_org and a.nodes == [] and a.reviews


def test_direv_last_validation_applies():
    tut = f"CNRS (organisme, principale, 2020-) | {EPE_ASSOC}"
    pending = ref.assign(row(tutelles_perimetre=tut, validation_direv_2026_11_19="en_attente"))
    closed = ref.assign(row(tutelles_perimetre=tut, validation_direv_2026_11_19=ref.DIREV_CLOSED))
    assert pending.active and not pending.reviews
    assert not closed.active and not closed.reviews and "GE-COMPOSANTES-PE" in closed.nodes
    closed_empty = ref.assign(row(validation_direv_2026_11_19=ref.DIREV_CLOSED))
    assert closed_empty.reviews == [ref.REASON_CLOSED_NO_TUTELLE]


def test_build_sql_is_deterministic_and_has_no_semicolon_in_values():
    cnrs = "CNRS (organisme, principale, 2000-)"
    rows = [row(), row(rnsr="200012345X", libelle_court="L'ATELIER", tutelles_perimetre=cnrs, type_rnsr="Unité propre")]
    sql1, stats = ref.build_sql(rows, config.perimeters())
    sql2, _ = ref.build_sql(list(reversed(rows)), config.perimeters())
    assert sql1 == sql2
    assert "L'ATELIER" in sql1 and "$rpf$" in sql1
    assert stats["structures_chargees"] == 2 and stats["GE-UNITES-PROPRES-ORGANISMES"] == 1
    assert sql1.count(";") == len([s for s in sql1.split(";") if s.strip()])


def test_source_checksum_is_enforced(tmp_path):
    f = tmp_path / "laboratoires.csv"
    f.write_text("rnsr\n", encoding="utf-8")
    with pytest.raises(ValueError, match="Empreinte"):
        ref.read_source(f)
