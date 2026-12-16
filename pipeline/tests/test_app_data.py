"""Les données de l'application (app/data/referentiels.json) sont à jour et ne contiennent rien de privé."""
import json
import subprocess
import sys

from rpf.config import REPO_ROOT


def test_app_data_up_to_date_and_public():
    script = REPO_ROOT / "scripts" / "build_app_data.py"
    r = subprocess.run([sys.executable, str(script), "--verifier"], capture_output=True, text=True)
    assert r.returncode == 0, r.stdout + r.stderr
    data = json.loads((REPO_ROOT / "app" / "data" / "referentiels.json").read_text(encoding="utf-8"))
    assert {s["id"] for s in data["sources"]}.isdisjoint({"S56", "S57"})
    assert [p["id"] for p in data["dispositifs"]] == ["ANR:DGDS", "ANR:PIA", "EC:H2020", "EC:HE"]


def test_aucun_code_de_source_ni_de_decision_sur_la_page_sources():
    """Demande du porteur du 16/12/2026 : pas de Sxx ni de D-xx dans les textes du site (incompris des décideurs)."""
    import importlib.util
    import json
    import re

    from rpf.config import REPO_ROOT

    spec = importlib.util.spec_from_file_location("build_app_data", REPO_ROOT / "scripts" / "build_app_data.py")
    mod = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(mod)
    textes = json.dumps([{k: v for k, v in s.items() if k != "id"} for s in mod.sources()]
                        + [mod.couverture()], ensure_ascii=False)
    assert not re.findall(r"\b(?:S\d{2}|D-\d{2})\b", textes)
    assert mod.sans_codes("Licence ODbL ; voir D-20") == "Licence ODbL"
    assert mod.sans_codes("Jeux AAPG (complément de S09)") == "Jeux AAPG"
    c = mod.couverture()
    assert {f["presence"] for f in c["financeurs"]} == {"complet", "partiel", "absent"}
    assert all(f["note"] for f in c["financeurs"]) and c["autres"]
