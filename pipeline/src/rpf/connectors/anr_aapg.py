"""S60 : complément AAPG de data.anr.fr pour ANR_01 (S09), décidé par D-19 le 15/12/2026.

Projets : https://data.anr.fr/explore/assets/aapg-projets/
Partenaires et tutelles : https://data.anr.fr/explore/assets/tutelles-aapg0/
Catalogue : ../../../../docs/sources.md#s60

Ce n'est pas une source de projets : les enregistrements S09 sont complétés par jointure sur le code projet et le
code partenaire ANR, identiques dans les deux sources. Apports : l'instrument fin (PRC, PRCE, JCJC, PRCI, PRME),
absent de S09, le comité d'évaluation, et les tutelles hébergeante et gestionnaire des partenaires.
Un RNSR de S60 ne complète que les partenaires S09 qui n'en ont pas ; une divergence est comptée, S09 est gardé.
Licence des jeux : ODbL (à la différence de S09, Licence Ouverte) : voir D-20 avant tout chargement en base.
"""
from __future__ import annotations

import hashlib
import json
from collections import Counter
from collections.abc import Callable
from dataclasses import dataclass, field
from datetime import UTC, datetime
from pathlib import Path

from rpf.connectors.anr import _rnsr, _text, read_table
from rpf.models import ProjectRecord

SOURCE_ID = "S60"
EXPORT_URL = "https://data.anr.fr/api/explore/v2.1/catalog/datasets/{}/exports/csv?delimiter=%3B"
DATASETS = {"projets": "aapg-projets", "partenaires": "tutelles-aapg0"}


def fetch_raw(raw_dir: Path, http_get: Callable[[str], bytes] | None = None) -> Path:
    """Télécharge les deux exports CSV dans data/raw/S60/<date>/ avec un manifeste (URL, octets, SHA-256)."""
    if http_get is None:
        import httpx

        def http_get(url: str) -> bytes:
            for attempt in (1, 2, 3):
                try:
                    r = httpx.get(url, timeout=600, follow_redirects=True)
                    r.raise_for_status()
                    return r.content
                except httpx.HTTPError:
                    if attempt == 3:
                        raise
            raise AssertionError  # pragma: no cover
    target = raw_dir / SOURCE_ID / datetime.now(UTC).strftime("%Y-%m-%d")
    target.mkdir(parents=True, exist_ok=True)
    manifest = {"source_id": SOURCE_ID, "fetched_at": datetime.now(UTC).isoformat(timespec="seconds"), "files": {}}
    for kind, dataset in DATASETS.items():
        url = EXPORT_URL.format(dataset)
        content = http_get(url)
        (target / f"{dataset}.csv").write_bytes(content)
        manifest["files"][kind] = {"name": f"{dataset}.csv", "url": url, "bytes": len(content),
                                   "sha256": hashlib.sha256(content).hexdigest()}
    (target / "manifest.json").write_text(json.dumps(manifest, ensure_ascii=False, indent=1), encoding="utf-8")
    return target


@dataclass
class AapgComplement:
    projects: dict[str, dict] = field(default_factory=dict)
    partners: dict[str, dict] = field(default_factory=dict)
    stats: Counter = field(default_factory=Counter)

    @classmethod
    def load(cls, raw_path: Path) -> AapgComplement:
        c = cls()
        for r in read_table(raw_path / f"{DATASETS['projets']}.csv"):
            code = _text(r.get("code_projet_anr"))
            if code:
                c.projects[code] = {"instrument": _text(r.get("sigle_instrument")),
                                    "committee": _text(r.get("intitule_complet_du_comite"))}
        for r in read_table(raw_path / f"{DATASETS['partenaires']}.csv"):
            code = _text(r.get("code_partenaire_anr"))
            if code:
                c.partners[code] = {"host": _text(r.get("nom_tutelle_hebergeante")),
                                    "manager": _text(r.get("nom_tutelle_gestionnaire")),
                                    "rnsr": _rnsr(r.get("numero_rnsr_laboratoire"))}
        return c

    def apply(self, rec: ProjectRecord) -> ProjectRecord:
        """Complète un enregistrement S09 en place ; ne remplace jamais une valeur déjà fournie par S09."""
        p = self.projects.get(rec.source_record_id)
        if p:
            self.stats["projets_completes"] += 1
            rec.instrument_detail = p["instrument"]
            if p["committee"] and p["committee"] not in rec.funder_classification:
                rec.funder_classification.append(p["committee"])
        for part in rec.participants:
            q = self.partners.get(part.source_participant_id or "")
            if not q:
                continue
            self.stats["partenaires_completes"] += 1
            part.host_institution = q["host"]
            part.managing_institution = q["manager"]
            if q["rnsr"] and part.rnsr is None:
                part.rnsr = q["rnsr"]
                self.stats["partenaires_rnsr_ajoutes"] += 1
            elif q["rnsr"] and part.rnsr != q["rnsr"]:
                self.stats["partenaires_rnsr_divergents"] += 1
        return rec
