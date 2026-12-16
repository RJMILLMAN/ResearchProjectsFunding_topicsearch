"""Contrôle des volumes avant chargement (M4.3, D-38)."""
import pytest

from rpf import controle

S = {"baisse_max": 0.05, "hausse_max": 0.20, "taille_base_max_mo": 900}


def test_seuils_de_la_configuration():
    assert controle.seuils() == S


@pytest.mark.parametrize(("avant", "apres", "anomalie"), [
    (None, 100, None),          # première exécution : rien à comparer
    (0, 100, None),
    (1000, 1000, None),
    (1000, 950, None),          # baisse de 5 % : seuil atteint, pas franchi
    (1000, 949, "baisse"),
    (1000, 1200, None),         # hausse de 20 % : seuil atteint, pas franchi
    (1000, 1201, "hausse"),
    (1000, 0, "baisse"),        # source vide : fichier tronqué ou format changé
])
def test_evaluer(avant, apres, anomalie):
    e = controle.evaluer("S09", avant, apres, S)
    assert (e.anomalie is None) if anomalie is None else e.anomalie.startswith(anomalie)


class FausseBase:
    def __init__(self, dernier, taille_mo):
        self.dernier, self.taille_mo = dernier, taille_mo

    def execute(self, sql, params=None):
        val = self.taille_mo if "pg_database_size" in sql else self.dernier.get(params[0])

        class R:
            def fetchone(self_inner):
                return None if val is None else (val,)
        return R()


def test_controler_arrete_le_chargement(monkeypatch, tmp_path):
    from rpf import load

    monkeypatch.setattr(load, "read_staging", lambda d: d)
    monkeypatch.setattr(load, "prepare", lambda recs, source_id, france_only: (list(range(recs)), [], [], {}))
    res = controle.controler(FausseBase({"S09": 1000, "S10": 500}, 700.0), {"S09": 990, "S10": 300, "S01": 40}, s=S)
    assert [e.anomalie is None for e in res["ecarts"]] == [True, False, True]
    assert res["anomalies"] == ["S10 : baisse de 40.0% (seuil 5%)"]
    assert "Chargement arrêté" in controle.rendre(res)
    res = controle.controler(FausseBase({"S09": 1000}, 950.0), {"S09": 1000}, s=S)
    assert res["anomalies"] == ["base de 950 Mo (seuil 900 Mo)"]
    res = controle.controler(FausseBase({"S09": 1000}, 700.0), {"S09": 1000}, s=S)
    assert res["anomalies"] == [] and "Chargement autorisé" in controle.rendre(res)


def test_calendrier_identique_au_workflow():
    import yaml

    from rpf.config import REPO_ROOT

    wf = (REPO_ROOT / ".github" / "workflows" / "ingest.yml").read_text(encoding="utf-8")
    cal = yaml.safe_load(controle.CONFIG.read_text(encoding="utf-8"))["calendrier"]
    assert f'- cron: "{cal}"' in wf
