"""Projets des requêtes thématiques versionnées (M3.7, D-17), écrits en base pour l'application.

Mêmes règles et même code que le rapport de couverture (``rpf.rapport.appliquer``) : termes du titre cherchés dans
le titre et les mots-clés, expressions du résumé dans le résumé, mot entier ou expression exacte, sans casse.
Calcul sur tous les projets de l'application (vue ``app_projet``) ; le filtre de périmètre est fait par l'application.
Chaque requête est remplacée en une transaction (table ``project_thematic_match``, migration 0009).
"""
from __future__ import annotations

from rpf.rapport import appliquer
from rpf.themes import QUERY_DIR, load_query

PROJETS_SQL = """
    select p.project_id, concat_ws(' ', p.title, p.title_en), concat_ws(' ', array_to_string(p.keywords, ' ')),
           concat_ws(' ', p.abstract, p.abstract_en)
    from app_projet p"""


def codes() -> list[str]:
    return sorted(f.stem for f in QUERY_DIR.glob("*.yaml"))


def calculer(conn, code: str) -> list[tuple[str, str, list[str]]]:
    """(projet, confiance, blocs) pour chaque projet retenu par la requête."""
    query = load_query(code)
    out = []
    for pid, titre, mots, resume in conn.execute(PROJETS_SQL).fetchall():
        c = appliquer(query, titre, mots, resume)
        if c.confiance:
            out.append((pid, c.confiance, sorted(c.blocs_titre | c.blocs_resume)))
    return out


def ecrire(conn, code: str) -> dict:
    """Remplace les projets de la requête en une transaction ; renvoie les comptes."""
    query = load_query(code)
    lignes = calculer(conn, code)
    with conn.transaction():
        retires = conn.execute("delete from project_thematic_match where query_code = %s", (code,)).rowcount
        with conn.cursor().copy("copy project_thematic_match (query_code, project_id, confidence, blocks, "
                                "query_fingerprint) from stdin") as cp:
            for pid, conf, blocs in lignes:
                cp.write_row((code, pid, conf, blocs, query.fingerprint()))
    return {"requete": code, "empreinte": query.fingerprint(), "projets": len(lignes),
            "confiance_haute": sum(1 for x in lignes if x[1] == "haute"), "lignes_remplacees": retires}
