"""S09 / S10 : ANR_01 (DOS-DGDS) et ANR_02 (DGPIE), fichiers projets + partenaires sur data.gouv.fr (M2.2).

ANR_01 : https://www.data.gouv.fr/datasets/60ca2086030c7b7e52e2c02e/
ANR_02 : https://www.data.gouv.fr/datasets/60ca244980d5c4f0aecd07d1/
Catalogue : ../../../../docs/sources.md#s09

- Les URL des ressources changent à chaque mise à jour : elles sont résolues par l'API data.gouv au moment du
  téléchargement (fichiers « depuis 2010 », conformes à D-05), jamais codées en dur.
- Formats : CSV (séparateur « ; ») de préférence ; le classeur Excel du même jeu, aux mêmes colonnes, est accepté.
- Données personnelles : les colonnes du responsable scientifique (nom, prénom, ORCID) ne sont jamais lues.
- Dispositif : le code de programme (ANR_01) ou d'action (ANR_02) est rapproché du référentiel des dispositifs
  (variantes de casse comprises, M1.5) ; un code inconnu est gardé brut et compté, jamais deviné.
- Période (D-05) : les éditions antérieures à 2010 sont écartées et comptées.
"""
from __future__ import annotations

import csv
import hashlib
import json
import re
from collections import Counter, defaultdict
from collections.abc import Callable, Iterable, Iterator
from dataclasses import dataclass
from datetime import UTC, date, datetime
from pathlib import Path

from rpf.connectors.base import Connector
from rpf.link import instruments
from rpf.models import ParticipantRecord, ProjectRecord

DATASETS = {"S09": "60ca2086030c7b7e52e2c02e", "S10": "60ca244980d5c4f0aecd07d1"}
DATAGOUV_API = "https://www.data.gouv.fr/api/1/datasets/{}/"
PERSONAL_COLUMNS = frozenset({
    "Projet.Partenaire.Responsable_scientifique.Nom",
    "Projet.Partenaire.Responsable_scientifique.Prenom",
    "Projet.Partenaire.Responsable_scientifique.ORCID",
})
RNSR_RE = re.compile(r"^\d{9}[A-Z]$")
# D-05 (14/12/2026) : ANR couvert depuis 2010 ; ANR_02 contient des éditions 2006-2007, écartées
FIRST_YEAR = 2010
_RESOURCE_RE = re.compile(r"depuis-2010-projets-finances-\d{8}-(projets|partenaires)\.(csv|xlsx)$")


@dataclass(frozen=True)
class Layout:
    """Colonnes propres à chaque jeu (les noms des colonnes de partenaires sont communs)."""

    source_id: str
    instrument_parent: str
    instrument_col: str
    year_col: str
    start_col: str
    amount_col: str
    title_en_col: str | None
    abstract_en_col: str | None


LAYOUTS = {
    "S09": Layout("S09", "ANR:DGDS", "Programme.Acronyme", "AAP.Edition", "Projet.T0 scientifique",
                  "Projet.Montant.AF.Aide_allouee.ANR", "Projet.Titre.Anglais", "Projet.Resume.Anglais"),
    "S10": Layout("S10", "ANR:PIA", "Action.Titre.Francais", "Action.Edition", "Projet.Date_debut",
                  "Projet.Aide_allouee", None, None),
}


# --- lecture et conversion des valeurs ---------------------------------------------------------------------

def read_table(path: Path) -> Iterator[dict]:
    """Lignes d'un fichier CSV (« ; ») ou Excel, sans les colonnes de données personnelles."""
    if path.suffix == ".xlsx":
        import openpyxl

        rows = openpyxl.load_workbook(path, read_only=True).worksheets[0].iter_rows(values_only=True)
        header = [str(h) for h in next(rows)]
        for r in rows:
            yield {k: v for k, v in zip(header, r, strict=False) if k not in PERSONAL_COLUMNS}
        return
    csv.field_size_limit(2**31 - 1)
    with path.open(encoding="utf-8-sig", newline="") as f:
        for r in csv.DictReader(f, delimiter=";"):
            yield {k: v for k, v in r.items() if k not in PERSONAL_COLUMNS}


def _text(v) -> str | None:
    if v is None:
        return None
    s = str(v).strip()
    return s or None


def _bool(v) -> bool:
    return v is True or str(v).strip().lower() in {"true", "1", "oui", "vrai"}


def _float(v) -> float | None:
    if v in (None, ""):
        return None
    if isinstance(v, (int, float)):
        return float(v)
    s = str(v).strip().replace(" ", "").replace(" ", "").replace(",", ".")
    try:
        return float(s)
    except ValueError:
        return None


def _int(v) -> int | None:
    f = _float(v)
    return int(f) if f is not None else None


def _date(v) -> date | None:
    if v in (None, ""):
        return None
    if isinstance(v, datetime):
        return v.date()
    if isinstance(v, date):
        return v
    m = re.match(r"(\d{4})-(\d{2})-(\d{2})", str(v).strip())
    return date(int(m[1]), int(m[2]), int(m[3])) if m else None


def _rnsr(v) -> str | None:
    s = (_text(v) or "").upper()
    return s if RNSR_RE.match(s) else None


# --- téléchargement ----------------------------------------------------------------------------------------

def resolve_resources(dataset: dict) -> dict[str, dict]:
    """Ressources « projets » et « partenaires » d'un jeu data.gouv (réponse de l'API), CSV de préférence."""
    found: dict[str, dict] = {}
    for r in dataset.get("resources", []):
        m = _RESOURCE_RE.search(r.get("url", ""))
        if not m:
            continue
        kind, fmt = m.groups()
        if kind not in found or (fmt == "csv" and not found[kind]["url"].endswith(".csv")):
            found[kind] = {"url": r["url"], "title": r.get("title"), "last_modified": r.get("last_modified")}
    missing = {"projets", "partenaires"} - set(found)
    if missing:
        raise RuntimeError(f"Ressources introuvables dans le jeu data.gouv : {sorted(missing)}")
    return found


# --- connecteur --------------------------------------------------------------------------------------------

class AnrConnector(Connector):
    """Connecteur commun à ANR_01 et ANR_02 ; la classe fille fixe source_id."""

    source_id = "S09"

    def __init__(self, raw_dir: Path, seed: list[dict] | None = None) -> None:
        super().__init__(raw_dir)
        self.layout = LAYOUTS[self.source_id]
        self.seed = seed if seed is not None else instruments.load_seed()
        self.stats: Counter = Counter()
        self.unknown_instruments: Counter = Counter()

    def fetch_raw(self, http_get: Callable[[str], bytes] | None = None) -> Path:
        """Télécharge les deux fichiers dans data/raw/<source>/<date>/ et écrit un manifeste (URL, SHA-256)."""
        if http_get is None:
            import httpx

            def http_get(url: str) -> bytes:
                for attempt in (1, 2):
                    try:
                        r = httpx.get(url, timeout=600, follow_redirects=True)
                        r.raise_for_status()
                        return r.content
                    except httpx.HTTPError:
                        if attempt == 2:
                            raise
                raise AssertionError  # pragma: no cover
        dataset = json.loads(http_get(DATAGOUV_API.format(DATASETS[self.source_id])))
        target = self.raw_dir / datetime.now(UTC).strftime("%Y-%m-%d")
        target.mkdir(parents=True, exist_ok=True)
        manifest = {"source_id": self.source_id, "dataset": DATASETS[self.source_id],
                    "fetched_at": datetime.now(UTC).isoformat(timespec="seconds"), "files": {}}
        for kind, res in sorted(resolve_resources(dataset).items()):
            content = http_get(res["url"])
            name = res["url"].rsplit("/", 1)[-1]
            (target / name).write_bytes(content)
            manifest["files"][kind] = {"name": name, "url": res["url"], "bytes": len(content),
                                       "sha256": hashlib.sha256(content).hexdigest(),
                                       "last_modified": res["last_modified"]}
        (target / "manifest.json").write_text(json.dumps(manifest, ensure_ascii=False, indent=1), encoding="utf-8")
        return target

    @staticmethod
    def _pick(raw_path: Path, kind: str) -> Path:
        files = sorted(p for p in raw_path.iterdir() if p.name.endswith((f"-{kind}.csv", f"-{kind}.xlsx")))
        if not files:
            raise FileNotFoundError(f"Aucun fichier « {kind} » dans {raw_path}")
        csvs = [p for p in files if p.suffix == ".csv"]
        return (csvs or files)[-1]

    def participants(self, path: Path) -> dict[str, list[ParticipantRecord]]:
        by_project: dict[str, list[ParticipantRecord]] = defaultdict(list)
        for r in read_table(path):
            code = _text(r.get("Projet.Code_Decision"))
            name = _text(r.get("Projet.Partenaire.Nom_organisme"))
            if not code:
                continue
            self.stats["partenaires"] += 1
            raw_rnsr = _text(r.get("Projet.Partenaire.Code_RNSR"))
            rnsr = _rnsr(raw_rnsr)
            self.stats["partenaires_rnsr"] += rnsr is not None
            self.stats["partenaires_rnsr_invalide"] += raw_rnsr is not None and rnsr is None
            self.stats["partenaires_sans_nom"] += name is None
            by_project[code].append(ParticipantRecord(
                raw_name=name or "(nom non publié)",
                role="coordinateur" if _bool(r.get("Projet.Partenaire.Est_coordinateur")) else "partenaire",
                funded_amount=_float(r.get("Projet.Partenaire.Aide_allouee.ANR")),
                rnsr=rnsr,
                source_participant_id=_text(r.get("Projet.Partenaire.Code_Decision")),
                category=_text(r.get("Projet.Partenaire.Categorie_organisme")),
                city=_text(r.get("Projet.Partenaire.Adresse.Ville")),
                country=_text(r.get("Projet.Partenaire.Adresse.Pays")),
            ))
        return by_project

    def to_staging(self, raw_path: Path, complement=None) -> Iterable[ProjectRecord]:
        """complement : AapgComplement (S60, D-19), appliqué aux enregistrements S09 seulement."""
        lay = self.layout
        partners = self.participants(self._pick(raw_path, "partenaires"))
        seen = set()
        for r in read_table(self._pick(raw_path, "projets")):
            code = _text(r.get("Projet.Code_Decision"))
            if not code:
                self.stats["projets_sans_code"] += 1
                continue
            if code in seen:
                self.stats["projets_en_double"] += 1
                continue
            seen.add(code)
            year = _int(r.get(lay.year_col))
            if year is not None and year < FIRST_YEAR:
                self.stats["projets_hors_periode"] += 1
                continue
            raw_instrument = _text(r.get(lay.instrument_col))
            instrument_id = (instruments.resolve_code(self.seed, lay.instrument_parent, raw_instrument)
                             if raw_instrument else None)
            if raw_instrument and instrument_id is None:
                self.unknown_instruments[raw_instrument] += 1
            doi = _text(r.get("Projet.DOI")) if _bool(r.get("Projet.DOI.Actif")) else None
            self.stats["projets"] += 1
            self.stats["projets_sans_partenaire"] += code not in partners
            rec = ProjectRecord(
                source_id=lay.source_id, source_record_id=code, funder_id="ANR", grant_id_raw=code,
                acronym=_text(r.get("Projet.Acronyme")),
                title=_text(r.get("Projet.Titre.Francais")),
                abstract=_text(r.get("Projet.Resume.Francais")),
                title_en=_text(r.get(lay.title_en_col)) if lay.title_en_col else None,
                abstract_en=_text(r.get(lay.abstract_en_col)) if lay.abstract_en_col else None,
                language="fr",
                instrument_code=instrument_id, instrument_raw=raw_instrument,
                call_year=year,
                start_date=_date(r.get(lay.start_col)),
                funded_amount=_float(r.get(lay.amount_col)),
                grant_doi=doi.lower() if doi else None,
                participants=partners.get(code, []),
            )
            yield complement.apply(rec) if complement is not None else rec


class Anr01Connector(AnrConnector):
    source_id = "S09"


class Anr02Connector(AnrConnector):
    source_id = "S10"
