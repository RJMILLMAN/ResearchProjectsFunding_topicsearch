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
