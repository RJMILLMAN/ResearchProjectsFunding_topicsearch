"""Génère app/src/lib/requetes-versionnees.json à partir de config/requetes/*.yaml (D-17, M3.7).

Usage : python scripts/render_requetes_app.py

L'application applique les mêmes termes que le pipeline (rpf.rapport.appliquer) : termes du titre cherchés dans le
titre et les mots-clés, expressions du résumé dans le résumé, mot entier ou expression exacte, sans casse.
L'empreinte est celle de rpf.themes.ThematicQuery.fingerprint ; la CI vérifie que le fichier est à jour.
"""
from __future__ import annotations

import json
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT / "pipeline" / "src"))

from rpf.themes import QUERY_DIR, load_query  # noqa: E402

OUT = ROOT / "app" / "src" / "lib" / "requetes-versionnees.json"


def termes(liste) -> list[str]:
    """Forme cherchée : guillemets de la source retirés, minuscules, sans doublon, dans l'ordre du fichier."""
    out: list[str] = []
    for t in liste:
        t = t.strip('"').lower()
        if t and t not in out:
            out.append(t)
    return out


def main() -> None:
    requetes = []
    for f in sorted(QUERY_DIR.glob("*.yaml")):
        q = load_query(f.stem)
        requetes.append({
            "code": q.code,
            "libelle": q.label,
            "empreinte": q.fingerprint(),
            "blocs": [{"code": b.code, "libelle": b.label, "cercle": b.circle,
                       "termes_titre": termes(b.title_terms), "termes_resume": termes(b.abstract_terms)}
                      for b in q.blocks],
        })
    OUT.write_text(json.dumps(requetes, ensure_ascii=False, indent=1) + "\n", encoding="utf-8")
    print(f"{OUT.relative_to(ROOT)} : {len(requetes)} requête(s)")


if __name__ == "__main__":
    main()
