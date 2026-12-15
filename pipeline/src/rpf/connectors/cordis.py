"""S27 : fichier projets de CORDIS, complément des jeux PCRI S28 à S31, décidé par D-22 le 15/12/2026.

Archives : https://cordis.europa.eu/data/cordis-HORIZONprojects-csv.zip et cordis-h2020projects-csv.zip
Catalogue : ../../../../docs/sources.md#s27

Ce n'est pas une source de projets : les enregistrements PCRI sont complétés par jointure sur le numéro de projet.
Apports : titre (absent de la PCRI pour Horizon 2020, l'ERC et les MSCA), dates de début et de fin, coût total,
DOI du projet. Une valeur déjà fournie par la PCRI n'est jamais remplacée. Licence CC BY 4.0 (attribution).
Seul project.csv est lu ; les participants de CORDIS restent au lot 2.
Le résumé (objective) contient des points-virgules non protégés : les colonnes qui le suivent sont décalées. Les
colonnes lues avant lui (titre, dates, coûts) restent justes ; le DOI est cherché dans toute la ligne et retenu
seulement s'il vaut 10.3030/<id> (correction du 15/12/2026, journal 0030).
"""
from __future__ import annotations

import csv
import hashlib
import io
import json
import re
import zipfile
from collections import Counter
from collections.abc import Callable
from dataclasses import dataclass, field
from datetime import UTC, datetime
from pathlib import Path

from rpf.connectors.anr import _date, _float, _text
from rpf.models import ProjectRecord

SOURCE_ID = "S27"
_DOI = re.compile(r"10\.3030/\d+")
URL = "https://cordis.europa.eu/data/{}"
ARCHIVES = {"HE": "cordis-HORIZONprojects-csv.zip", "H2020": "cordis-h2020projects-csv.zip"}
NEEDED = {"S28": ("HE",), "S29": ("H2020",), "S30": ("HE", "H2020"), "S31": ("HE", "H2020")}


def fetch_raw(raw_dir: Path, frameworks: tuple[str, ...], http_get: Callable[[str], bytes] | None = None) -> Path:
    """Télécharge les archives CORDIS demandées dans data/raw/S27/<date>/, avec un manifeste."""
    if http_get is None:
        import httpx

        def http_get(url: str) -> bytes:
            for attempt in (1, 2, 3):
                try:
                    r = httpx.get(url, timeout=1200, follow_redirects=True)
                    r.raise_for_status()
                    return r.content
                except httpx.HTTPError:
                    if attempt == 3:
                        raise
            raise AssertionError  # pragma: no cover
    target = raw_dir / SOURCE_ID / datetime.now(UTC).strftime("%Y-%m-%d")
    target.mkdir(parents=True, exist_ok=True)
    manifest = {"source_id": SOURCE_ID, "fetched_at": datetime.now(UTC).isoformat(timespec="seconds"), "files": {}}
    for fw in frameworks:
        name = ARCHIVES[fw]
        content = http_get(URL.format(name))
        (target / name).write_bytes(content)
        manifest["files"][fw] = {"name": name, "url": URL.format(name), "bytes": len(content),
                                 "sha256": hashlib.sha256(content).hexdigest()}
    (target / "manifest.json").write_text(json.dumps(manifest, ensure_ascii=False, indent=1), encoding="utf-8")
    return target


@dataclass
class CordisComplement:
    projects: dict[str, dict] = field(default_factory=dict)
    stats: Counter = field(default_factory=Counter)

    @classmethod
    def load(cls, raw_path: Path) -> CordisComplement:
        c = cls()
        csv.field_size_limit(2**31 - 1)
        for name in sorted(ARCHIVES.values()):
            path = raw_path / name
            if not path.exists():
                continue
            with zipfile.ZipFile(path) as z, z.open("project.csv") as f:
                for r in csv.DictReader(io.TextIOWrapper(f, encoding="utf-8-sig"), delimiter=";"):
                    pid = _text(r.get("id"))
                    if pid:
                        values = [v for k, v in r.items() if k is not None] + list(r.get(None) or [])
                        doi = f"10.3030/{pid}"
                        c.projects[pid] = {"title": _text(r.get("title")), "start": _date(r.get("startDate")),
                                           "end": _date(r.get("endDate")), "total": _float(r.get("totalCost")),
                                           "doi": doi if any(isinstance(v, str) and v.strip() == doi
                                                             for v in values) else None}
                        c.stats["doi_decales"] += _DOI.fullmatch((r.get("grantDoi") or "").strip()) is None
        return c

    def apply(self, rec: ProjectRecord) -> ProjectRecord:
        """Complète un enregistrement PCRI en place, sans remplacer une valeur déjà présente."""
        p = self.projects.get(rec.source_record_id)
        if not p:
            self.stats["projets_absents"] += 1
            return rec
        self.stats["projets_completes"] += 1
        if rec.title is None and p["title"]:
            rec.title = p["title"]
            self.stats["titres_ajoutes"] += 1
        if rec.start_date is None and p["start"]:
            rec.start_date = p["start"]
            self.stats["dates_ajoutees"] += 1
        if rec.end_date is None and p["end"]:
            rec.end_date = p["end"]
        if rec.total_cost is None and p["total"] is not None:
            rec.total_cost = p["total"]
        if rec.grant_doi is None and p["doi"]:
            rec.grant_doi = p["doi"].lower()
        return rec
