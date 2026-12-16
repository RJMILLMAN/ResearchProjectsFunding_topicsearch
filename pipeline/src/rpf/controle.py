"""Contrôle des volumes avant chargement (M4.3, D-38).

Pour chaque source, le nombre de projets que le chargement retiendrait (même filtre que ``rpf load``, D-24) est
comparé à celui de la dernière exécution réussie (``ingestion_run.n_fetched``). L'exécution s'arrête, sans rien
charger, si une source perd plus de 5 % de ses projets, en gagne plus de 20 %, ou si la base dépasse 900 Mo
(seuils de ``config/mise_a_jour.yaml``). L'échec de l'exécution planifiée déclenche la notification de GitHub.
"""
from __future__ import annotations

from dataclasses import dataclass
from pathlib import Path

import yaml

from rpf.config import REPO_ROOT

CONFIG = REPO_ROOT / "config" / "mise_a_jour.yaml"


def seuils() -> dict:
    return yaml.safe_load(CONFIG.read_text(encoding="utf-8"))["controle_volumes"]


@dataclass
class Ecart:
    source_id: str
    avant: int | None
    apres: int
    anomalie: str | None

    @property
    def variation(self) -> float | None:
        return None if not self.avant else (self.apres - self.avant) / self.avant


def evaluer(source_id: str, avant: int | None, apres: int, s: dict) -> Ecart:
    """Une source sans exécution réussie précédente passe : il n'y a rien à quoi la comparer."""
    if not avant:
        return Ecart(source_id, avant, apres, None)
    v = (apres - avant) / avant
    if v < -s["baisse_max"]:
        return Ecart(source_id, avant, apres, f"baisse de {-v:.1%} (seuil {s['baisse_max']:.0%})")
    if v > s["hausse_max"]:
        return Ecart(source_id, avant, apres, f"hausse de {v:.1%} (seuil {s['hausse_max']:.0%})")
    return Ecart(source_id, avant, apres, None)


DERNIER_SQL = ("select n_fetched from ingestion_run where source_id = %s and status = 'success' "
               "order by finished_at desc nulls last, run_id desc limit 1")


def controler(conn, staging: dict[str, Path], france_only: bool = True, s: dict | None = None) -> dict:
    """Renvoie les écarts par source, la taille de la base et la liste des anomalies (vide : chargement autorisé)."""
    from rpf.load import prepare, read_staging

    s = s or seuils()
    ecarts = []
    for source_id, dossier in staging.items():
        projets = prepare(read_staging(dossier), source_id, france_only)[0]
        row = conn.execute(DERNIER_SQL, (source_id,)).fetchone()
        ecarts.append(evaluer(source_id, row[0] if row else None, len(projets), s))
    taille_mo = conn.execute("select pg_database_size(current_database()) / 1048576.0").fetchone()[0]
    anomalies = [f"{e.source_id} : {e.anomalie}" for e in ecarts if e.anomalie]
    if taille_mo > s["taille_base_max_mo"]:
        anomalies.append(f"base de {taille_mo:.0f} Mo (seuil {s['taille_base_max_mo']} Mo)")
    return {"ecarts": ecarts, "taille_mo": float(taille_mo), "anomalies": anomalies}


def rendre(res: dict) -> str:
    lignes = ["| Source | Dernière exécution | Cette exécution | Variation | Contrôle |", "|---|---:|---:|---:|---|"]
    for e in res["ecarts"]:
        var = "—" if e.variation is None else f"{e.variation:+.1%}"
        avant = "—" if not e.avant else f"{e.avant:,}".replace(",", " ")
        apres = f"{e.apres:,}".replace(",", " ")
        lignes.append(f"| {e.source_id} | {avant} | {apres} | {var} | {e.anomalie or 'conforme'} |")
    lignes.append(f"\nTaille de la base : {res['taille_mo']:.0f} Mo.")
    lignes.append("Chargement autorisé." if not res["anomalies"] else
                  "**Chargement arrêté** : " + " ; ".join(res["anomalies"]))
    return "\n".join(lignes)
