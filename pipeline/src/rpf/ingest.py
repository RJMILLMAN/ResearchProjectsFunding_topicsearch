"""Téléchargement (ou relecture d'un dossier brut) et normalisation vers le staging (M2.2, M2.3), sans écriture en base.

Utilisé par ``rpf ingest`` et par ``rpf reconstruire`` (D-35).
"""
from __future__ import annotations

import gzip
import importlib
import json
from pathlib import Path

CONNECTORS = {
    "S09": "rpf.connectors.anr:Anr01Connector", "S10": "rpf.connectors.anr:Anr02Connector",
    "S28": "rpf.connectors.pcri:HorizonEuropeConnector", "S29": "rpf.connectors.pcri:H2020Connector",
    "S30": "rpf.connectors.pcri:ErcConnector", "S31": "rpf.connectors.pcri:MscaConnector",
    "S01": "rpf.connectors.scanr:ScanrConnector",
}
# Compléments d'une source (D-19 pour S09, D-22 pour S28 à S31)
COMPLEMENT_SOURCE = {"S09": "S60", "S28": "S27", "S29": "S27", "S30": "S27", "S31": "S27"}


def preparer(source_id: str, raw_dir: Path, sortie: Path, depuis: Path | None = None,
             complement: Path | None = None, structure_ids: list[str] | None = None,
             sans_complement: bool = False) -> tuple[Path, dict]:
    """Écrit ``<sortie>/<source>/<dossier brut>/`` (staging et rapport.json) ; renvoie le dossier et le rapport.

    ``depuis`` : dossier brut déjà présent (pas de téléchargement). ``complement`` : dossier du complément déjà
    présent (S60 ou S27), sinon téléchargé. ``structure_ids`` : structures du périmètre pour scanR (S01), ignorées
    quand ``depuis`` est donné.
    """
    if source_id not in CONNECTORS:
        raise ValueError(f"Pas de connecteur pour {source_id} (disponibles : {', '.join(sorted(CONNECTORS))}).")
    module, name = CONNECTORS[source_id].split(":")
    cls = getattr(importlib.import_module(module), name)
    if source_id == "S01":
        connector = cls(raw_dir, structure_ids=None if depuis else structure_ids)
    else:
        connector = cls(raw_dir)
    raw_path = depuis if depuis else connector.fetch_raw()
    comp = None
    if source_id == "S09" and not sans_complement:
        from rpf.connectors import anr_aapg

        comp = anr_aapg.AapgComplement.load(complement if complement else anr_aapg.fetch_raw(raw_dir))
    elif source_id in ("S28", "S29", "S30", "S31") and not sans_complement:
        from rpf.connectors import cordis

        comp = cordis.CordisComplement.load(
            complement if complement else cordis.fetch_raw(raw_dir, cordis.NEEDED[source_id]))
    out = sortie / source_id / raw_path.name
    out.mkdir(parents=True, exist_ok=True)
    with gzip.open(out / "projects.jsonl.gz", "wt", encoding="utf-8") as f:
        records = connector.to_staging(raw_path, comp) if comp else connector.to_staging(raw_path)
        for rec in records:
            f.write(rec.model_dump_json() + "\n")
    report = {"source_id": source_id, "brut": str(raw_path), "staging": str(out), **connector.stats,
              "codes_dispositif_inconnus": dict(connector.unknown_instruments.most_common(20)),
              **({f"complement_{k}": v for k, v in comp.stats.items()} if comp else {})}
    (out / "rapport.json").write_text(json.dumps(report, ensure_ascii=False, indent=1), encoding="utf-8")
    return out, report
