"""S28-S31 : jeux PCRI du MESRE (Horizon Europe, H2020, ERC, MSCA) sur le portail ODS (M2.3).

Endpoint : https://data.enseignementsup-recherche.gouv.fr/api/explore/v2.1/catalog/datasets/<id>/exports/parquet
Catalogue : ../../../../docs/sources.md#s28

- Une ligne par participation ; tous les participants des projets, quel que soit leur pays.
- Les jeux ERC (S30) et MSCA (S31) sont inclus dans S28 et S29 (mêmes numéros de projet, mesuré le 15/12/2026) :
  ils apportent le type de bourse (StG, CoG, AdG...) ou d'action MSCA (DN, PF-EF...), réunis en M2.5 par la clé
  native (financeur EC, numéro de projet).
- Dispositif : partie de programme du référentiel (EC:HORIZON.1.1 pour Horizon Europe, EC:H2020/ERC pour
  Horizon 2020, M2.3) ; un code absent du référentiel (missions Horizon Europe) rattache au programme et est compté.
- Participants : les lignes identiques (même entité, même structure, même rôle) sont réunies et leurs montants
  additionnés ; la PCRI publie ainsi plusieurs établissements sous un libellé commun (« CERCA Institution »).
  Aucune colonne nominative dans ces jeux.
- Pas de dates de début et de fin, pas de titre pour Horizon 2020, l'ERC et les MSCA : complément CORDIS (S27, D-22),
  appliqué par to_staging quand il est fourni.
"""
from __future__ import annotations

import hashlib
import json
from collections import Counter
from collections.abc import Callable, Iterable
from datetime import UTC, datetime
from pathlib import Path

from rpf.connectors.anr import _float, _int, _rnsr, _text
from rpf.connectors.base import Connector
from rpf.link import instruments
from rpf.models import ParticipantRecord, ProjectRecord

ODS_BASE = "https://data.enseignementsup-recherche.gouv.fr/api/explore/v2.1/catalog/datasets"
DATASETS = {
    "S28": "fr-esr-horizon-projects-entities",
    "S29": "fr-esr-h2020-projects-entities",
    "S30": "fr-esr-erc-projects-entities",
    "S31": "fr-esr-msca-projects-entities",
}
FRAMEWORKS = {"Horizon Europe": "HE", "Horizon 2020": "H2020"}
# Partie de programme implicite des jeux thématiques (ils n'ont pas de colonne programme_code)
DEFAULT_PART = {"S30": {"HE": "HORIZON.1.1", "H2020": "ERC"}, "S31": {"HE": "HORIZON.1.2", "H2020": "MSCA"}}
ID_FIELDS = {"paysage": "paysage_id", "ror": "ror", "siren": "siren", "siret": "siret"}
JOINED_ROLES = {"associated partner": "partenaire associé", "organization partner": "partenaire associé",
                "international partner": "partenaire associé", "thirdparty": "entité affiliée",
                "affiliated entity": "entité affiliée"}


def instrument_id(seed_ids: set[str], framework: str, part: str | None) -> str:
    """Partie de programme du référentiel, sinon le programme lui-même (jamais un code deviné)."""
    if part:
        candidate = f"EC:{part}" if framework == "HE" else f"EC:H2020/{part}"
        if candidate in seed_ids:
            return candidate
    return f"EC:{framework}"


def participant_role(role: str | None, participates_as: str | None) -> str:
    joined = JOINED_ROLES.get((participates_as or "").strip().lower())
    if joined:
        return joined
    return "coordinateur" if (role or "").strip().upper() in {"COORDINATOR", "PI"} else "partenaire"


def _keywords(v) -> list[str]:
    s = _text(v)
    if not s:
        return []
    sep = "|" if "|" in s else (";" if ";" in s else None)
    return [k.strip() for k in s.split(sep) if k.strip()] if sep else [s]


class PcriConnector(Connector):
    source_id = "S28"

    def __init__(self, raw_dir: Path, seed: list[dict] | None = None) -> None:
        super().__init__(raw_dir)
        self.seed_ids = {r["instrument_id"] for r in (seed if seed is not None else instruments.load_seed())}
        self.stats: Counter = Counter()
        self.unknown_instruments: Counter = Counter()

    def fetch_raw(self, http_get: Callable[[str], bytes] | None = None) -> Path:
        if http_get is None:
            import httpx

            def http_get(url: str) -> bytes:
                for attempt in (1, 2, 3):
                    try:
                        r = httpx.get(url, timeout=1800, follow_redirects=True)
                        r.raise_for_status()
                        return r.content
                    except httpx.HTTPError:
                        if attempt == 3:
                            raise
                raise AssertionError  # pragma: no cover
        dataset = DATASETS[self.source_id]
        url = f"{ODS_BASE}/{dataset}/exports/parquet"
        content = http_get(url)
        target = self.raw_dir / datetime.now(UTC).strftime("%Y-%m-%d")
        target.mkdir(parents=True, exist_ok=True)
        (target / f"{dataset}.parquet").write_bytes(content)
        manifest = {"source_id": self.source_id, "fetched_at": datetime.now(UTC).isoformat(timespec="seconds"),
                    "files": {"participations": {"name": f"{dataset}.parquet", "url": url, "bytes": len(content),
                                                 "sha256": hashlib.sha256(content).hexdigest()}}}
        (target / "manifest.json").write_text(json.dumps(manifest, ensure_ascii=False, indent=1), encoding="utf-8")
        return target

    def _rows(self, raw_path: Path) -> list[dict]:
        import pandas as pd

        df = pd.read_parquet(raw_path / f"{DATASETS[self.source_id]}.parquet")
        df = df.astype(object).where(df.notna(), None)
        return df.to_dict("records")

    def _participant(self, r: dict) -> tuple[tuple, ParticipantRecord, float | None]:
        source = (_text(r.get("entities_id_source")) or "").lower()
        ent_id = _text(r.get("entities_id"))
        rnsr = _rnsr(r.get("numero_national_de_structure"))
        structure = _text(r.get("structure_name"))
        entity = _text(r.get("entities_name")) or "(nom non publié)"
        role = participant_role(r.get("role") or r.get("role_entity"), r.get("participates_as"))
        key = (source, ent_id or entity, rnsr or "", role)
        ids = {ID_FIELDS[source]: ent_id} if source in ID_FIELDS and ent_id else {}
        if "siren" not in ids and _text(r.get("siren_main")):
            ids["siren"] = _text(r.get("siren_main"))
        pic = _text(r.get("generalpic"))
        amount = _float(r.get("fund_eur") if r.get("fund_eur") is not None else r.get("funding_entity"))
        part = ParticipantRecord(
            raw_name=structure if structure and rnsr else entity,
            role=role, rnsr=rnsr, pic=pic.split(".")[0] if pic else None,
            source_participant_id=" | ".join(key),
            category=_text(r.get("cordis_type_entity_name_fr")),
            country=_text(r.get("country_name_fr")),
            managing_institution=entity if structure and rnsr else None,
            **ids,
        )
        return key, part, amount

    def to_staging(self, raw_path: Path, complement=None) -> Iterable[ProjectRecord]:
        """complement : CordisComplement (S27, D-22) pour le titre, les dates, le coût total et le DOI."""
        projects: dict[str, list[dict]] = {}
        for r in self._rows(raw_path):
            pid = _text(r.get("project_id"))
            if pid:
                projects.setdefault(pid.split(".")[0], []).append(r)
            else:
                self.stats["lignes_sans_projet"] += 1
        for pid in sorted(projects):
            rows = projects[pid]
            first = rows[0]
            framework = FRAMEWORKS.get(_text(first.get("framework")) or "")
            if framework is None:
                self.stats["programme_inconnu"] += 1
                continue
            part = _text(first.get("programme_code")) or DEFAULT_PART.get(self.source_id, {}).get(framework)
            inst = instrument_id(self.seed_ids, framework, part)
            if part and inst == f"EC:{framework}":
                self.unknown_instruments[f"{framework}/{part}"] += 1
            participants: dict[tuple, ParticipantRecord] = {}
            amounts: dict[tuple, float] = {}
            for r in rows:
                key, p, amount = self._participant(r)
                if key in participants:
                    self.stats["participations_reunies"] += 1
                else:
                    participants[key] = p
                if amount is not None:
                    amounts[key] = amounts.get(key, 0.0) + amount
            for key, p in participants.items():
                p.funded_amount = amounts.get(key)
            if first.get("funding_project") is not None:
                total = _float(first.get("funding_project"))
            else:
                total = sum(amounts.values()) if amounts else None
            detail = (_text(first.get("destination_detail_code")) if self.source_id == "S31" else None) or (
                _text(first.get("destination_code")) if self.source_id == "S30" else None) or "/".join(
                x for x in (_text(first.get("action_id")), _text(first.get("action_detail_id"))) if x) or None
            classification = []
            for col in ("destination_name_en", "panel_name", "thema_name_en"):
                v = _text(first.get(col))
                if v and v not in classification:
                    classification.append(v)
            self.stats["projets"] += 1
            self.stats[f"statut_{(_text(first.get('status_code')) or 'inconnu').lower()}"] += 1
            self.stats["projets_avec_participant_fr"] += any(p.country == "France" for p in participants.values())
            rec = ProjectRecord(
                source_id=self.source_id, source_record_id=pid, funder_id="EC", grant_id_raw=pid,
                acronym=_text(first.get("acronym")), title=_text(first.get("title_project")),
                abstract=_text(first.get("abstract")), language="en",
                instrument_code=inst, instrument_raw=part, instrument_detail=detail,
                call_year=_int(first.get("call_year")), funded_amount=total,
                keywords=_keywords(first.get("free_keywords")), funder_classification=classification,
                participants=list(participants.values()),
            )
            yield complement.apply(rec) if complement is not None else rec


class HorizonEuropeConnector(PcriConnector):
    source_id = "S28"


class H2020Connector(PcriConnector):
    source_id = "S29"


class ErcConnector(PcriConnector):
    source_id = "S30"


class MscaConnector(PcriConnector):
    source_id = "S31"
