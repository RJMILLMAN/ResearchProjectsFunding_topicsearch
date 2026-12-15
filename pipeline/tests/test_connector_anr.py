"""Connecteur ANR (M2.2) : lecture CSV et Excel, données personnelles écartées, période D-05, dispositifs."""
import json

import openpyxl

from rpf.connectors.anr import PERSONAL_COLUMNS, Anr01Connector, Anr02Connector, read_table, resolve_resources

SEED = [
    {"instrument_id": "ANR:DGDS/LabCom", "parent_id": "ANR:DGDS", "label": "LabCom", "variantes": "LABCOM | LabCom"},
    {"instrument_id": "ANR:PIA/LABX", "parent_id": "ANR:PIA", "label": "LABX", "variantes": ""},
]
P01 = ["Projet.Code_Decision", "AAP.Edition", "Projet.Acronyme", "Projet.Titre.Francais", "Projet.Titre.Anglais",
       "Projet.Resume.Francais", "Projet.Resume.Anglais", "Programme.Acronyme", "Projet.Montant.AF.Aide_allouee.ANR",
       "Projet.T0 scientifique", "Projet.DOI.Actif", "Projet.DOI"]
PART = ["Projet.Code_Decision", "Projet.Acronyme", "Projet.Partenaire.Code_Decision",
        "Projet.Partenaire.Est_coordinateur", "Projet.Partenaire.Nom_organisme",
        "Projet.Partenaire.Categorie_organisme", "Projet.Partenaire.Code_RNSR",
        "Projet.Partenaire.Responsable_scientifique.Nom", "Projet.Partenaire.Responsable_scientifique.Prenom",
        "Projet.Partenaire.Responsable_scientifique.ORCID", "Projet.Partenaire.Adresse.Ville",
        "Projet.Partenaire.Adresse.Pays", "Projet.Partenaire.Aide_allouee.ANR"]


def _csv(path, header, rows):
    lines = [";".join(f'"{h}"' for h in header)] + [";".join(f'"{v}"' for v in r) for r in rows]
    path.write_text("\n".join(lines) + "\n", encoding="utf-8")


def _raw_s09(tmp_path):
    d = tmp_path / "S09"
    d.mkdir()
    _csv(d / "anr-dgds-depuis-2010-projets-finances-20261202-projets.csv", P01, [
        ["ANR-21-CE19-0004", "2021", "VIBRA", "Vibrations du fauteuil roulant", "Wheelchair vibrations",
         "Résumé", "Abstract", "LABCOM", "123 456,5", "2021-10-01", "True", "10.67599/ANR-21-CE19-0004"],
        ["ANR-21-CE19-0004", "2021", "VIBRA", "doublon", "", "", "", "LabCom", "", "", "False", ""],
        ["ANR-09-BLAN-0001", "2009", "OLD", "Ancien", "", "", "", "BLANC", "", "", "False", ""],
        ["ANR-22-XXXX-0001", "2022", "NEW", "Code inconnu", "", "", "", "NOUVEAU", "", "", "False", "10.1/x"],
    ])
    _csv(d / "anr-dgds-depuis-2010-projets-finances-20261202-partenaires.csv", PART, [
        ["ANR-21-CE19-0004", "VIBRA", "ANR-21-CE19-0004-01", "True", "CNRS", "EPST", "200919203n", "Dupont",
         "Jean", "0000-0001", "Gif", "France", "100000"],
        ["ANR-21-CE19-0004", "VIBRA", "ANR-21-CE19-0004-02", "False", "CNRS", "EPST", "pas-un-rnsr", "Martin",
         "Anne", "", "Orsay", "France", ""],
    ])
    return d


def test_read_table_never_returns_personal_columns(tmp_path):
    d = _raw_s09(tmp_path)
    rows = list(read_table(next(d.glob("*partenaires.csv"))))
    assert rows and not (set(rows[0]) & PERSONAL_COLUMNS)


def test_s09_to_staging(tmp_path):
    c = Anr01Connector(tmp_path / "raw", seed=SEED)
    recs = {r.source_record_id: r for r in c.to_staging(_raw_s09(tmp_path))}
    assert set(recs) == {"ANR-21-CE19-0004", "ANR-22-XXXX-0001"}
    r = recs["ANR-21-CE19-0004"]
    assert r.funder_id == "ANR" and r.call_year == 2021 and r.funded_amount == 123456.5
    assert r.title_en == "Wheelchair vibrations" and r.language == "fr"
    assert r.instrument_code == "ANR:DGDS/LabCom" and r.instrument_raw == "LABCOM"   # variante de casse reconnue
    assert r.grant_doi == "10.67599/anr-21-ce19-0004" and str(r.start_date) == "2021-10-01"
    coord, other = r.participants
    assert coord.role == "coordinateur" and coord.rnsr == "200919203N" and coord.funded_amount == 100000
    assert other.rnsr is None and other.source_participant_id == "ANR-21-CE19-0004-02"
    new = recs["ANR-22-XXXX-0001"]
    assert new.instrument_code is None and new.instrument_raw == "NOUVEAU" and new.grant_doi is None
    assert c.unknown_instruments == {"NOUVEAU": 1}
    assert c.stats["projets_en_double"] == 1 and c.stats["projets_hors_periode"] == 1
    assert c.stats["partenaires_rnsr_invalide"] == 1


def test_s10_reads_excel_projects(tmp_path):
    d = tmp_path / "S10"
    d.mkdir()
    wb = openpyxl.Workbook()
    wb.active.append(["Projet.Code_Decision", "Projet.Date_debut", "Action.Edition", "Action.Titre.Francais",
                      "Projet.Acronyme", "Projet.Titre.Francais", "Projet.Resume.Francais", "Projet.Aide_allouee",
                      "Projet.DOI.Actif", "Projet.DOI"])
    wb.active.append(["ANR-11-LABX-0001", None, 2011, "LABX", "LX", "Un labex", None, 0, False, None])
    wb.save(d / "anr-dgpie-depuis-2010-projets-finances-20261210-projets.xlsx")
    _csv(d / "anr-dgpie-depuis-2010-projets-finances-20261210-partenaires.csv",
         ["Projet.Code_Decision", "Projet.Partenaire.Code_Decision", "Projet.Partenaire.Est_coordinateur",
          "Projet.Partenaire.Nom_organisme"], [["ANR-11-LABX-0001", "ANR-11-LABX-0001-01", "True", "UPSaclay"]])
    (r,) = list(Anr02Connector(tmp_path / "raw", seed=SEED).to_staging(d))
    assert r.instrument_code == "ANR:PIA/LABX" and r.funded_amount == 0 and r.title_en is None
    assert r.participants[0].raw_name == "UPSaclay"


def test_resolve_resources_prefers_csv():
    base = "https://static.data.gouv.fr/x/anr-dgds-depuis-2010-projets-finances-20261202-"
    dataset = {"resources": [{"url": base + "projets.xlsx"}, {"url": base + "projets.csv"},
                             {"url": base + "partenaires.json"}, {"url": base + "partenaires.xlsx"},
                             {"url": "https://x/anr-dgds-2005-2009-projets-finances-20261002-projets.csv"}]}
    found = resolve_resources(dataset)
    assert found["projets"]["url"].endswith("projets.csv") and found["partenaires"]["url"].endswith(".xlsx")


def test_fetch_raw_writes_files_and_manifest(tmp_path):
    base = "https://static.data.gouv.fr/x/anr-dgds-depuis-2010-projets-finances-20261202-"
    pages = {
        "https://www.data.gouv.fr/api/1/datasets/60ca2086030c7b7e52e2c02e/": json.dumps(
            {"resources": [{"url": base + "projets.csv"}, {"url": base + "partenaires.csv"}]}).encode(),
        base + "projets.csv": b"a;b\n", base + "partenaires.csv": b"c;d\n",
    }
    target = Anr01Connector(tmp_path / "raw", seed=SEED).fetch_raw(http_get=pages.__getitem__)
    manifest = json.loads((target / "manifest.json").read_text())
    assert manifest["files"]["projets"]["bytes"] == 4 and len(manifest["files"]["partenaires"]["sha256"]) == 64
    assert (target / "anr-dgds-depuis-2010-projets-finances-20261202-projets.csv").read_bytes() == b"a;b\n"


def test_s60_complement_enriches_s09_without_overwriting(tmp_path):
    from rpf.connectors.anr_aapg import AapgComplement, fetch_raw

    pages = {
        "https://data.anr.fr/api/explore/v2.1/catalog/datasets/aapg-projets/exports/csv?delimiter=%3B":
            b'code_projet_anr;sigle_instrument;intitule_complet_du_comite\n'
            b'ANR-21-CE19-0004;PRC;CE19 - Technologies pour la sant\xc3\xa9\n',
        "https://data.anr.fr/api/explore/v2.1/catalog/datasets/tutelles-aapg0/exports/csv?delimiter=%3B":
            b'code_partenaire_anr;nom_tutelle_hebergeante;nom_tutelle_gestionnaire;numero_rnsr_laboratoire\n'
            b'ANR-21-CE19-0004-01;Univ A;CNRS;200919203N\n'
            b'ANR-21-CE19-0004-02;Univ B;Univ B;201722532X\n',
    }
    s60 = fetch_raw(tmp_path / "raw", http_get=pages.__getitem__)
    assert json.loads((s60 / "manifest.json").read_text())["files"]["projets"]["bytes"] > 0
    comp = AapgComplement.load(s60)
    connector = Anr01Connector(tmp_path / "raw", seed=SEED)
    recs = {r.source_record_id: r for r in connector.to_staging(_raw_s09(tmp_path), comp)}
    r = recs["ANR-21-CE19-0004"]
    assert r.instrument_detail == "PRC" and r.funder_classification == ["CE19 - Technologies pour la santé"]
    assert r.instrument_code == "ANR:DGDS/LabCom"                  # le dispositif S09 n'est pas remplacé
    coord, other = r.participants
    assert coord.host_institution == "Univ A" and coord.managing_institution == "CNRS" and coord.rnsr == "200919203N"
    assert other.rnsr == "201722532X"                               # RNSR invalide dans S09 : complété par S60
    assert recs["ANR-22-XXXX-0001"].instrument_detail is None
    assert comp.stats["projets_completes"] == 1 and comp.stats["partenaires_rnsr_ajoutes"] == 1
