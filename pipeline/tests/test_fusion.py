"""Fusion exacte des participations répétées d'une source à l'autre (D-33, rpf.link.fusion)."""
from rpf.link.fusion import Ligne, fusions


def lg(pid, sources, org="LAB", projet="EC:1", montant=True, rang=1, role="partenaire"):
    return Ligne(pid, projet, org, montant, rang, role, frozenset(sources))


def test_scanr_fusionne_dans_le_financeur():
    # Cas mesuré le 15/12/2026 (EC:101039361) : le laboratoire publié par la PCRI et par scanR
    f = fusions([lg(2, {"S01"}, montant=True, rang=3), lg(1, {"S28"}, role="coordinateur")])
    assert f == {2: 1}


def test_financeur_garde_meme_sans_montant():
    # scanR n'apporte que le lien au laboratoire : le montant et le rôle restent ceux du financeur
    f = fusions([lg(1, {"S01"}, montant=True), lg(2, {"S09"}, montant=False)])
    assert f == {1: 2}


def test_deux_partenaires_d_une_meme_source_restent_distincts():
    # Deux équipes d'un même laboratoire publiées par l'ANR, plus scanR : scanR rejoint la première seulement
    f = fusions([lg(1, {"S09"}), lg(2, {"S09"}), lg(3, {"S01"})])
    assert f == {3: 1}


def test_deux_fichiers_pcri_fusionnes():
    f = fusions([lg(1, {"S28"}), lg(2, {"S31"}), lg(3, {"S01"})])
    assert f == {2: 1, 3: 1}


def test_sources_absorbees_comptent():
    # Deux lignes scanR pour un seul partenaire du financeur : la seconde reste à part, sans fusion devinée
    f = fusions([lg(1, {"S09"}), lg(2, {"S01"}), lg(3, {"S01"})])
    assert f == {2: 1}


def test_groupes_separes_par_projet_et_organisation():
    f = fusions([lg(1, {"S28"}), lg(2, {"S01"}, org="AUTRE"), lg(3, {"S01"}, projet="EC:2")])
    assert f == {}


def test_participation_sans_source_jamais_fusionnee():
    assert fusions([lg(1, {"S09"}), lg(2, set())]) == {}


def test_coordinateur_prefere_a_rang_egal():
    f = fusions([lg(5, {"S30"}, role="partenaire"), lg(9, {"S28"}, role="coordinateur")])
    assert f == {5: 9}


def test_montant_a_defaut_scanr_plafonne():
    from rpf.link.fusion import complements

    # PIA : l'ANR (S10) ne publie pas le montant ; scanR le publie. Plafond : l'aide totale du projet
    lignes = [lg(1, {"S10"}, montant=False, projet="ANR:A"), lg(2, {"S01"}, projet="ANR:A"),
              lg(3, {"S10"}, montant=False, projet="ANR:B"), lg(4, {"S01"}, projet="ANR:B")]
    lignes[0].montant, lignes[1].montant, lignes[0].aide_totale = None, 300.0, 1000.0
    lignes[2].montant, lignes[3].montant, lignes[2].aide_totale = None, 2000.0, 1000.0
    f = fusions(lignes)
    assert f == {2: 1, 4: 3}
    c, ecartees = complements(lignes, f)
    assert c == {1: (300.0, "S01")} and ecartees == [4]


def test_pas_de_montant_a_defaut_si_financeur_publie():
    from rpf.link.fusion import complements

    lignes = [lg(1, {"S28"}), lg(2, {"S01"})]
    lignes[0].montant, lignes[1].montant = 500.0, 500.0
    assert complements(lignes, fusions(lignes)) == ({}, [])
