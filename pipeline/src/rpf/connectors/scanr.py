"""S01 : scanR, index scanr-projects (Elasticsearch public, sans clé) (M2.1).

Endpoint : POST https://scanr.enseignementsup-recherche.gouv.fr/api/scanr-projects/_search
Lien labo : participants[].structure.id (identifiant RNSR / Paysage).
Catalogue : ../../../../docs/sources.md#s01

- Filtrage sur les structures du périmètre : RNSR des laboratoires (lus en base, table org_perimeter) et identifiants
  Paysage des établissements du site (config/referentiels, hors organismes nationaux : D-21).
- Données personnelles : le champ persons (noms des porteurs) n'est jamais demandé à l'API (liste _source fermée).
- Financeur : correspondance explicite type scanR -> financeur du référentiel ; un type sans correspondance est
  compté et écarté, jamais deviné.
- Période (D-05) : ANR depuis 2010, Union européenne depuis 2014 ; les projets antérieurs sont comptés et écartés.
- Dispositif : code d'appel ANR rapproché du référentiel (variantes de casse comprises), programme pour l'UE.
"""
from __future__ import annotations

import gzip
import hashlib
import json
import re
from collections import Counter
from collections.abc import Callable, Iterable
from datetime import UTC, datetime
from pathlib import Path

from rpf.config import CONFIG_DIR
from rpf.connectors.anr import _float, _int, _rnsr, _text
from rpf.connectors.base import Connector
from rpf.link import instruments
from rpf.models import ParticipantRecord, ProjectRecord

ENDPOINT = "https://scanr.enseignementsup-recherche.gouv.fr/api/scanr-projects/_search"
SOURCE_FIELDS = ["id", "type", "year", "acronym", "label", "description", "action", "budgetTotal", "budgetFinanced",
                 "participants", "keywords", "domains"]
PAGE = 500
# Type scanR -> (financeur, programme du référentiel pour le dispositif)
FUNDERS = {
    "ANR": ("ANR", "ANR:DGDS"),
    "PIA ANR": ("ANR", "ANR:PIA"),
    "Horizon Europe": ("EC", "EC:HE"),
    "Horizon 2020": ("EC", "EC:H2020"),
    "DIM Ile-de-France": ("IDF", None),
    "INCa": ("INCA", None),
    "ANSES": ("ANSES", None),
    "SIRANo": ("DGOS", None),
}
_PAYSAGE = re.compile(r"^[0-9A-Za-z]{5}$")
# D-05 (14/12/2026) : ANR depuis 2010, Union européenne depuis 2014 ; pas de borne décidée pour les autres financeurs
FIRST_YEAR = {"ANR": 2010, "EC": 2014}


def local_establishment_ids(path: Path = CONFIG_DIR / "referentiels" / "upsaclay_institutions.yaml") -> list[str]:
    """Identifiants Paysage des établissements du site, sans les organismes nationaux (D-21)."""
    import yaml

    data = yaml.safe_load(path.read_text(encoding="utf-8"))
    rows = data["institutions"] if isinstance(data, dict) else data
    return sorted(r["paysage"] for r in rows if r.get("paysage") and "organisme national" not in (r.get("role") or ""))


def perimeter_lab_ids(establishment: str = "UPSACLAY") -> list[str]:
    """RNSR des structures du périmètre, lus en base (la liste source est privée et n'est pas versionnée)."""
    from rpf import db

    with db.connect() as conn:
        rows = conn.execute(
            "select distinct o.rnsr from organization o join org_perimeter p using (org_id) "
            "where p.establishment_code = %s and o.rnsr is not null order by 1", (establishment,)).fetchall()
    return [r[0] for r in rows]


def _post(body: dict) -> dict:
    import httpx

    for attempt in (1, 2, 3):
        try:
            r = httpx.post(ENDPOINT, json=body, timeout=120)
            r.raise_for_status()
            return r.json()
        except httpx.HTTPError:
            if attempt == 3:
                raise
    raise AssertionError  # pragma: no cover


def _label(v) -> str | None:
    if isinstance(v, dict):
        return _text(v.get("fr")) or _text(v.get("default")) or _text(v.get("en"))
    return _text(v)


class ScanrConnector(Connector):
    source_id = "S01"

    def __init__(self, raw_dir: Path, structure_ids: list[str] | None = None, seed: list[dict] | None = None):
        super().__init__(raw_dir)
        self.structure_ids = structure_ids
        self.seed = seed if seed is not None else instruments.load_seed()
        self.seed_ids = {r["instrument_id"] for r in self.seed}
        self.stats: Counter = Counter()
        self.unknown_instruments: Counter = Counter()

    def query(self) -> dict:
        if not self.structure_ids:
            raise ValueError("Liste des structures du périmètre vide")
        return {"terms": {"participants.structure.id.keyword": sorted(set(self.structure_ids))}}

    def fetch_raw(self, post: Callable[[dict], dict] = _post) -> Path:
        """Pagination par search_after (tri sur l'identifiant) ; écrit hits.jsonl.gz et un manifeste."""
        target = self.raw_dir / datetime.now(UTC).strftime("%Y-%m-%d")
        target.mkdir(parents=True, exist_ok=True)
        path = target / "hits.jsonl.gz"
        after, n = None, 0
        with gzip.open(path, "wt", encoding="utf-8") as f:
            while True:
                body = {"size": PAGE, "query": self.query(), "_source": SOURCE_FIELDS, "sort": [{"id.keyword": "asc"}]}
                if after:
                    body["search_after"] = after
                hits = post(body)["hits"]["hits"]
                for h in hits:
                    f.write(json.dumps(h["_source"], ensure_ascii=False) + "\n")
                n += len(hits)
                if len(hits) < PAGE:
                    break
                after = hits[-1]["sort"]
        digest = hashlib.sha256(path.read_bytes()).hexdigest()
        query_hash = hashlib.sha256(json.dumps(self.query(), sort_keys=True).encode()).hexdigest()
        manifest = {"source_id": self.source_id, "fetched_at": datetime.now(UTC).isoformat(timespec="seconds"),
                    "endpoint": ENDPOINT, "structures": len(set(self.structure_ids)), "query_sha256": query_hash,
                    "files": {"hits": {"name": path.name, "records": n, "bytes": path.stat().st_size,
                                       "sha256": digest}}}
        (target / "manifest.json").write_text(json.dumps(manifest, ensure_ascii=False, indent=1), encoding="utf-8")
        return target

    def _participant(self, p: dict) -> ParticipantRecord:
        s = p.get("structure") or {}
        sid = _text(s.get("id")) or _text(p.get("participant_id"))
        rnsr = _rnsr(sid)
        paysage = sid if sid and not rnsr and _PAYSAGE.match(sid) else None
        name = _label(s.get("label")) or (_label(p.get("label")) or "").split("__-__")[0].strip() or "(nom non publié)"
        addr = s.get("mainAddress") or {}
        role = "coordinateur" if (p.get("role") or "").lower() == "coordinator" else "partenaire"
        self.stats["participants"] += 1
        self.stats["participants_identifies"] += p.get("participant_to_identify") == "identified"
        return ParticipantRecord(raw_name=name, role=role, funded_amount=_float(p.get("funding")), rnsr=rnsr,
                                 paysage_id=paysage, source_participant_id=_text(p.get("id")),
                                 city=_text(addr.get("city")), country=_text(addr.get("country")))

    def _instrument(self, programme: str | None, action: dict) -> tuple[str | None, str | None]:
        raw = _text(action.get("id")) or _label(action.get("label"))
        if programme in ("ANR:DGDS", "ANR:PIA") and raw:
            return instruments.resolve_code(self.seed, programme, raw), raw
        return programme, raw

    def to_staging(self, raw_path: Path) -> Iterable[ProjectRecord]:
        seen = set()
        with gzip.open(raw_path / "hits.jsonl.gz", "rt", encoding="utf-8") as f:
            for line in f:
                d = json.loads(line)
                pid, kind = _text(d.get("id")), _text(d.get("type"))
                if not pid or pid in seen:
                    self.stats["projets_en_double_ou_sans_id"] += 1
                    continue
                seen.add(pid)
                if kind not in FUNDERS:
                    self.stats[f"type_sans_financeur:{kind}"] += 1
                    continue
                funder, programme = FUNDERS[kind]
                year = _int(d.get("year"))
                if year is not None and year < FIRST_YEAR.get(funder, 0):
                    self.stats["projets_hors_periode"] += 1
                    continue
                inst, raw = self._instrument(programme, d.get("action") or {})
                if programme and raw and inst is None:
                    self.unknown_instruments[f"{kind}/{raw}"] += 1
                label, desc = d.get("label") or {}, d.get("description") or {}
                french = bool(_text(label.get("fr")))
                kw = d.get("keywords") or {}
                keywords = sorted({k for lang in ("fr", "en", "default") for k in (kw.get(lang) or []) if k})
                self.stats["projets"] += 1
                self.stats[f"type:{kind}"] += 1
                yield ProjectRecord(
                    source_id=self.source_id, source_record_id=pid, funder_id=funder, grant_id_raw=pid,
                    acronym=_label(d.get("acronym")),
                    title=_text(label.get("fr")) or _text(label.get("default")) or _text(label.get("en")),
                    abstract=_text(desc.get("fr")) or _text(desc.get("default")) or _text(desc.get("en")),
                    title_en=_text(label.get("en")) if french else None,
                    abstract_en=_text(desc.get("en")) if french else None, language="fr" if french else "en",
                    instrument_code=inst, instrument_raw=raw, call_year=year,
                    total_cost=_float(d.get("budgetTotal")), funded_amount=_float(d.get("budgetFinanced")),
                    keywords=keywords,
                    participants=[self._participant(p) for p in d.get("participants") or []],
                )
