"""Périmètre iso (D-41, variante A) : affectation des unités du référentiel, sur des lignes fictives.

Le référentiel réel est interne à l'établissement et n'est pas versé au dépôt : ces tests n'en reprennent aucune ligne.
"""
from rpf import config
from rpf.link import referentiel_iso as iso

CHAMPS = ["validation", "openalex_id", "nom_openalex", "type_openalex", "labo_id_direv", "sigle", "nom_direv",
          "actif", "numero_unite", "rnsr", "idhal", "ville", "niveau", "ensembles", "faculte",
          "etablissements_composantes", "universites_uvsq_ueve", "organismes", "regle", "a_verifier",
          "nb_travaux_corpus", "commentaire"]


def ligne(**k) -> dict:
    r = dict.fromkeys(CHAMPS, "")
    r.update({"niveau": "unité", "actif": "1"})
    r.update(k)
    return r


def noeuds(rows, **opt):
    affs, stats = iso.affectations(rows, config.perimeters(), iso.Options(**opt))
    return {a.rnsr or a.acronym: a for a in affs}, stats


def test_variante_a_exclut_unites_propres_ua_et_unites_fermees():
    rows = [
        ligne(sigle="UA1", rnsr="200000001A", ensembles="Unité propre UVSQ/UEVE (exclue)"),
        ligne(sigle="FERM", rnsr="200000002B", ensembles="PE", actif="0"),
        ligne(sigle="HORS", rnsr="200000003C", ensembles="Hors GE (unité hors site)"),
        ligne(sigle="OK", rnsr="200000004D", ensembles="PE"),
    ]
    affs, stats = noeuds(rows, unites_fermees=False)
    assert set(affs) == {"200000004D"}
    assert stats["non_chargees"] == 3
    assert affs["200000004D"].nodes[:2] == ["LABO-200000004D", "GE-COMPOSANTES-PE"]


def test_ensembles_multiples_et_organismes():
    rows = [
        ligne(sigle="MIX", rnsr="200000005E", ensembles="PE | Établissement-composante"),
        ligne(sigle="UMR", rnsr="200000006F", ensembles="Unité propre ONR", organismes="CNRS|CEA"),
        ligne(sigle="UP", rnsr="200000007G", ensembles="Unité propre ONR", organismes="CEA"),
        ligne(sigle="UA2", rnsr="200000008H", ensembles="UMR ONR × UVSQ/UEVE"),
    ]
    affs, _ = noeuds(rows)
    assert {"GE-COMPOSANTES-PE", "GE-ETAB-COMPOSANTES"} <= set(affs["200000005E"].nodes)
    assert "GE-UMR-ORGANISMES" in affs["200000006F"].nodes
    assert "GE-UNITES-PROPRES-ORGANISMES" in affs["200000007G"].nodes
    assert "GE-UMR-UVSQ-UEVE" in affs["200000008H"].nodes


def test_rnsr_en_double_et_a_determiner_partent_en_revue():
    rows = [
        ligne(sigle="A", rnsr="200000009J", ensembles="PE"),
        ligne(sigle="B", rnsr="200000009J", ensembles="Unité propre ONR", organismes="CNRS"),
        ligne(sigle="C", rnsr="200000010K", ensembles="À déterminer"),
    ]
    affs, stats = noeuds(rows)
    assert affs["200000009J"].nodes == ["LABO-200000009J"] and affs["200000009J"].reviews
    assert affs["200000010K"].nodes == ["LABO-200000010K"] and affs["200000010K"].reviews
    assert stats["rnsr_contradictoires"] == 1


def test_doublon_rnsr_unite_active_retenue():
    rows = [
        ligne(sigle="NOUV", rnsr="200000011L", ensembles="PE"),
        ligne(sigle="ANC", rnsr="200000011L", ensembles="Unité propre ONR", organismes="CEA", actif="0"),
    ]
    affs, _ = noeuds(rows, unites_fermees=True)
    assert affs["200000011L"].acronym == "NOUV" and not affs["200000011L"].reviews


def test_unite_sans_rnsr_garde_ses_ensembles_pour_le_rattachement_par_sigle():
    affs, _ = noeuds([ligne(sigle="SANS", ensembles="PE")])
    a = affs["SANS"]
    assert not a.has_org and "GE-COMPOSANTES-PE" in a.nodes
    sql = iso.build_sql([a])
    assert "tmp_sigles" in sql and "cardinality(rs) = 1" in sql and "SANS" in sql


def test_successeur_rnsr_rattache_au_noeud_du_predecesseur():
    rows = [ligne(sigle="LAB", rnsr="200000012M", ensembles="PE")]
    succ = [{"rnsr": "200000012M", "successeur": "202600013N", "type_de_succession": "renouvellement",
             "annee_de_succession": "2026"}]
    affs, stats = iso.affectations(rows, config.perimeters(), iso.Options(), succ)
    s = next(a for a in affs if a.rnsr == "202600013N")
    assert s.nodes[0] == "LABO-200000012M" and stats["successeurs_rattaches"] == 1
    sql = iso.build_sql(affs)
    assert "on conflict (org_id) do nothing" in sql


def test_pas_de_point_virgule_dans_les_commentaires_sql():
    sql = iso.build_sql(noeuds([ligne(sigle="X", rnsr="200000014P", ensembles="PE")])[0].values())
    assert all(";" not in x.split("--", 1)[1] for x in sql.splitlines() if "--" in x)
