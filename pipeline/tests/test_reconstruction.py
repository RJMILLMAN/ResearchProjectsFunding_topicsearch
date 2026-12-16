"""Reconstruction depuis zéro (DoD de M2, D-35) : garde-fou, droits, restauration des archives, référentiels."""
import gzip
import hashlib
import json
import os
import re

import pytest

from rpf import reconstruction as rc
from rpf.config import REPO_ROOT

DB = os.environ.get("TEST_DATABASE_URL")


def test_droits_couvrent_toutes_les_vues_de_l_application():
    schema = (REPO_ROOT / "db" / "schema.sql").read_text(encoding="utf-8")
    droits = (REPO_ROOT / "db" / "droits.sql").read_text(encoding="utf-8")
    vues = set(re.findall(r"create (?:materialized )?view (app_[a-z_]+)", schema))
    grant = re.search(r"grant select on (.*?) to rpf_lecture_vues", droits, re.S).group(1)
    accordees = set(re.findall(r"app_[a-z_]+", grant))
    assert vues and vues == accordees
    assert "app_assistant_compter" in droits
    # Pas de point-virgule dans les commentaires (découpage par l'outil de migration), pas de mot de passe
    assert all(";" not in line for line in droits.splitlines() if line.lstrip().startswith("--"))
    assert "password" not in droits.lower()


def _fausse_version(tmp_path, monkeypatch, alterer=False):
    """Version GitHub simulée : un CSV compressé à l'archivage, un parquet copié tel quel, un CSV sans colonnes."""
    import httpx

    src = tmp_path / "version"
    src.mkdir()
    csv_texte = b"code;titre\nA;un\n"
    with gzip.open(src / "S10-projets.csv.gz", "wb") as g:
        g.write(csv_texte)
    (src / "S28-p.parquet").write_bytes(b"PAR1-faux")
    with gzip.open(src / "S10-partenaires.csv.gz", "wb") as g:
        g.write(b"code;nom\nA;Labo\n")
    entrees = [
        {"fichier": "S10/2026-12-15/projets.csv", "archive": "S10-projets.csv.gz",
         "sha256_origine": hashlib.sha256(b"autre" if alterer else csv_texte).hexdigest(), "colonnes_retirees": []},
        {"fichier": "S28/2026-12-15/p.parquet", "archive": "S28-p.parquet",
         "sha256_origine": hashlib.sha256(b"PAR1-faux").hexdigest(), "colonnes_retirees": []},
        {"fichier": "S10/2026-12-15/partenaires.csv", "archive": "S10-partenaires.csv.gz",
         "sha256_origine": "original-avec-colonnes", "colonnes_retirees": ["Projet.Partenaire.Responsable"]},
    ]
    (src / "archives.json").write_text(json.dumps(entrees), encoding="utf-8")

    class Rep:
        status_code = 200

        def raise_for_status(self):
            pass

        def json(self):
            return {"assets": [{"name": p.name, "url": f"fake://{p.name}"} for p in src.iterdir()]}

    monkeypatch.setattr(httpx, "get", lambda *a, **k: Rep())
    return lambda url, cible: cible.write_bytes((src / url.removeprefix("fake://")).read_bytes())


def test_restaurer_version_reconstitue_le_dossier_brut(tmp_path, monkeypatch):
    telecharger = _fausse_version(tmp_path, monkeypatch)
    res = rc.restaurer_version("brut-lot-1-1", tmp_path / "raw", telecharger=telecharger)
    assert res["controle"] == {"fichiers": 3, "empreintes_verifiees": 2, "sans_colonnes_nominatives": 1}
    assert (tmp_path / "raw/S10/2026-12-15/projets.csv").read_bytes() == b"code;titre\nA;un\n"
    assert (tmp_path / "raw/S28/2026-12-15/p.parquet").read_bytes() == b"PAR1-faux"
    assert res["dossiers"]["S10"] == tmp_path / "raw/S10/2026-12-15"
    assert not (tmp_path / "raw/_archives").exists()


def test_restaurer_version_refuse_une_empreinte_inattendue(tmp_path, monkeypatch):
    telecharger = _fausse_version(tmp_path, monkeypatch, alterer=True)
    with pytest.raises(rc.ReconstructionError, match="Empreinte inattendue"):
        rc.restaurer_version("brut-lot-1-1", tmp_path / "raw", telecharger=telecharger)


@pytest.mark.skipif(not DB, reason="TEST_DATABASE_URL absent")
def test_schema_droits_referentiels_puis_refus_d_une_base_non_vide(tmp_path, monkeypatch):
    import psycopg

    from rpf.link import referentiel

    with psycopg.connect(DB, autocommit=True) as conn:
        conn.execute("drop schema public cascade")
        conn.execute("create schema public")
        rc.verifier_base_vide(conn)                       # base vide : accepté
        rc.creer_schema(conn)
        assert conn.execute("select has_table_privilege('rpf_lecture_vues', 'app_projet', 'select')").fetchone()[0]
        assert not conn.execute("select has_table_privilege('rpf_lecture_vues', 'project', 'select')").fetchone()[0]
        assert conn.execute("select has_function_privilege('rpf_lecture_vues', "
                            "'app_assistant_compter(text, integer)', 'execute')").fetchone()[0]
        with pytest.raises(rc.ReconstructionError, match="non vide"):
            rc.verifier_base_vide(conn)
    # S56 est privé : deux structures fictives à la place, mêmes règles d'affectation
    lignes = [
        {"rnsr": "201521272L", "libelle_court": "LAB", "libelle_rnsr": "Labo fictif", "type_rnsr": "Unité propre",
         "tutelles_perimetre": "CEA (organisme, principale, 2017-)", "validation_direv_2026_11_19": ""},
        {"rnsr": "201521273M", "libelle_court": "SANS", "libelle_rnsr": "Sans tutelle", "type_rnsr": "Unité propre",
         "tutelles_perimetre": "", "validation_direv_2026_11_19": ""},
    ]
    monkeypatch.setattr(referentiel, "read_source", lambda path: lignes)
    with psycopg.connect(DB) as conn:
        bilan = rc.charger_referentiels(conn, tmp_path / "s56.csv")
    assert bilan["perimetre"]["structures_chargees"] == 2 and bilan["perimetre"]["revues"] >= 1
    assert bilan["financeurs"]["lignes"] > 0 and bilan["dispositifs"]["lignes"] > 0
    # La commande entière s'arrête avant toute écriture sur une base déjà remplie
    s56 = tmp_path / "s56.csv"
    s56.write_text("x", encoding="utf-8")
    monkeypatch.setenv("DATABASE_URL_UNPOOLED", DB)
    with pytest.raises(rc.ReconstructionError, match="non vide"):
        rc.reconstruire(s56, tmp_path / "travail", journal=lambda _: None)
    assert not (tmp_path / "travail").exists()
