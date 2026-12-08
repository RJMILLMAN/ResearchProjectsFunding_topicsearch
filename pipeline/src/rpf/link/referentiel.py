"""Périmètre d'un établissement : laboratoires et rattachements aux nœuds (M1.2, décisions D-06 et D-12).

Source pour UPSACLAY (D-06, décision du porteur du 08/12/2026) : table consolidée des rattachements
laboratoires ↔ tutelles ``data/export/cdp/laboratoires.csv`` du dépôt privé
RJMILLMAN/OpenAlex-PartenairePrive (export du 25/11/2026, 259 laboratoires), source S56 de
config/sources.yaml. Ce dépôt étant public, la table n'y est pas copiée : elle est lue depuis un clone
local du dépôt source et contrôlée par son empreinte SHA-256.

Règles d'affectation (docs/perimetres.md, section « Chargement du référentiel UPSACLAY ») :
une structure n'est rattachée à un nœud que si une règle explicite le permet ; sinon elle part en
file de revue (review_queue, kind perimetre_ambigu), jamais « au plus probable ».
"""

from __future__ import annotations

import csv
import hashlib
import json
import re
from collections import Counter
from dataclasses import dataclass, field
from pathlib import Path

ESTABLISHMENT_CODE = "UPSACLAY"
ESTABLISHMENT_NAME = "Université Paris-Saclay"
SOURCE_ID = "S56"
SOURCE_SHA256 = "94d1a7b8195bdc9bd3a3c3a415b51f7d2b38d7b3d4bf5a57376d59c447373578"
SOURCE_REF = "S56:2026-11-25"  # org_perimeter.assigned_by : source S56, export du 25/11/2026

RNSR_RE = re.compile(r"^\d{9}[A-Z]$")
TUTELLE_RE = re.compile(r"^(?P<name>.+?) \((?P<nature>[^,()]+), (?P<role>[^,()]+)(?:, (?P<since>[^()]*))?\)$")

EPE = "Université Paris-Saclay"
UNIV_GE = {"Université de Versailles Saint-Quentin-en-Yvelines", "Université d'Évry Val-d'Essonne"}
ETAB_NODES = {
    "AgroParisTech": "ETAB-AGROPARISTECH",
    "CentraleSupélec": "ETAB-CENTRALESUPELEC",
    "École normale supérieure Paris-Saclay": "ETAB-ENS-PARIS-SACLAY",
    "Institut d'Optique Graduate School": "ETAB-IOGS",
}
MIXED_TYPES = {"Unité mixte", "Unité mixte internationale"}
# Validation DiReV du 19/11/2026 : la dernière validation fait foi (décision du porteur du 25/11/2026).
# « en_attente » ne porte que sur le sigle au RNSR (appartenance validée) ; « suppression_validee » :
# structure fermée, conservée pour l'historique des projets mais marquée inactive.
DIREV_CLOSED = "suppression_validee_2026-11-19"
REASON_NO_TUTELLE = "Aucune tutelle du périmètre dans la source : rattachement au seul nœud LABO"
REASON_UNIV_ONLY = (
    "Unité propre d'une université membre associée (UVSQ / Évry), sans organisme, vérifiée dans CRISalid : "
    "affectation GE à confirmer (D-14)"
)
REASON_KEPT = (
    "Conservée sur décision du porteur du 08/12/2026 : unité mixte UVSQ / Évry dont le partenaire n'est pas "
    "un organisme du périmètre, à vérifier (D-14)"
)
REASON_NO_RULE = "Tutelles du périmètre sans règle GE / ETAB applicable : rattachement au seul nœud LABO"


@dataclass(frozen=True)
class Tutelle:
    name: str
    nature: str  # EPE, UNIV, GE, organisme
    role: str  # principale, associée
    since: str | None


@dataclass
class Assignment:
    rnsr: str
    acronym: str
    name: str
    nodes: list[str] = field(default_factory=list)
    reviews: list[str] = field(default_factory=list)
    has_org: bool = True
    active: bool = True


def file_sha256(path: Path) -> str:
    return hashlib.sha256(path.read_bytes()).hexdigest()


def parse_tutelles(value: str) -> list[Tutelle]:
    """Lit « Nom (nature, rôle, début-) | ... » ; la date de début peut manquer."""
    out = []
    for part in (p.strip() for p in value.split("|")):
        if not part:
            continue
        m = TUTELLE_RE.match(part)
        if not m:
            raise ValueError(f"Tutelle illisible : {part!r}")
        since = (m["since"] or "").rstrip("-").strip() or None
        out.append(Tutelle(m["name"].strip(), m["nature"].strip(), m["role"].strip(), since))
    return out


def assign(row: dict) -> Assignment:
    """Applique les règles d'affectation à une ligne de la table source."""
    rnsr = row["rnsr"].strip()
    acronym = row["libelle_court"].strip()
    a = Assignment(rnsr=rnsr, acronym=acronym, name=row["libelle_rnsr"].strip() or acronym)
    if not RNSR_RE.match(rnsr):
        a.has_org = False
        a.reviews.append(f"RNSR absent ou mal formé dans la source ({rnsr!r}) : structure non chargée")
        return a

    a.nodes.append(f"LABO-{rnsr}")
    tutelles = parse_tutelles(row["tutelles_perimetre"])
    names = {t.name for t in tutelles}
    organisms = [t for t in tutelles if t.nature == "organisme"]

    if EPE in names:
        a.nodes.append("GE-COMPOSANTES-PE")
    kind = row["type_rnsr"].strip()
    only_organisms = bool(tutelles) and len(organisms) == len(tutelles)
    if names & UNIV_GE and organisms:
        a.nodes.append("GE-UMR-UVSQ-UEVE")
    elif names & UNIV_GE and kind in MIXED_TYPES:
        a.nodes.append("GE-UMR-UVSQ-UEVE")
        a.reviews.append(REASON_KEPT)
    if kind == "Unité propre" and only_organisms:
        a.nodes.append("GE-UNITES-PROPRES-ORGANISMES")
    if kind != "Unité propre" and only_organisms:
        a.nodes.append("GE-UMR-ORGANISMES")
    etabs = sorted(ETAB_NODES[n] for n in names if n in ETAB_NODES)
    if etabs:
        a.nodes.append("GE-ETAB-COMPOSANTES")
        a.nodes.extend(etabs)

    if not tutelles:
        a.reviews.append(REASON_NO_TUTELLE)
    elif len(a.nodes) == 1:
        univ_only = {t.nature for t in tutelles} == {"UNIV"} and kind == "Unité propre"
        a.reviews.append(REASON_UNIV_ONLY if univ_only else REASON_NO_RULE)
    if row.get("validation_direv_2026_11_19", "").strip() == DIREV_CLOSED:
        a.active = False
    return a


def read_source(path: Path, expected_sha256: str = SOURCE_SHA256) -> list[dict]:
    digest = file_sha256(path)
    if digest != expected_sha256:
        raise ValueError(f"Empreinte inattendue pour {path} : {digest} (attendue {expected_sha256})")
    with path.open(encoding="utf-8", newline="") as f:
        return list(csv.DictReader(f))


def _q(value: str | None) -> str:
    if value is None:
        return "null"
    if ";" in value:
        raise ValueError(f"Point-virgule interdit (découpage du script de migration) : {value!r}")
    return "'" + value.replace("'", "''") + "'"


def _dollar(payload: str) -> str:
    """Littéral JSON en dollar-quoting (pas d'échappement d'apostrophes)."""
    if ";" in payload or "$rpf$" in payload:
        raise ValueError("Point-virgule ou délimiteur $rpf$ dans les données")
    return f"$rpf${payload}$rpf$::jsonb"


def build_sql(rows: list[dict], perimeters: dict) -> tuple[str, Counter]:
    """Script SQL déterministe et compact : les données passent par une table temporaire JSON.

    Le script s'exécute dans une seule transaction (connecteur Neon run_sql_transaction ou psql -1).
    Aucune valeur ne contient de point-virgule (découpage des scripts par l'outil de migration).
    """
    assignments = sorted((assign(r) for r in rows), key=lambda a: (a.rnsr, a.acronym))
    stats: Counter = Counter()
    code = perimeters["etablissement"]["code"]
    label = perimeters["etablissement"]["libelle"]
    stmts = [
        f"insert into establishment (establishment_code, name) values ({_q(code)}, {_q(label)}) on conflict do nothing"
    ]
    scales, nodes = [], []
    for i, scale in enumerate(perimeters["echelles"], start=1):
        scales.append(f"({_q(code)}, {_q(scale['code'])}, {_q(scale['libelle'])}, {i})")
        for n in scale.get("noeuds", []):
            nodes.append(f"({_q(code)}, {_q(n['code'])}, {_q(scale['code'])}, {_q(n['libelle'])})")
    stmts.append("insert into perimeter_scale (establishment_code, scale_code, label, sort_order) values\n  "
                 + ",\n  ".join(scales) + "\non conflict do nothing")
    stmts.append("insert into perimeter_node (establishment_code, node_code, scale_code, label) values\n  "
                 + ",\n  ".join(nodes) + "\non conflict do nothing")

    labs, reviews = [], []
    for a in assignments:
        if a.has_org:
            labs.append({"r": a.rnsr, "a": a.acronym, "n": a.name, "p": a.nodes, "i": a.active})
            stats["structures_chargees"] += 1
            for node in a.nodes:
                stats["LABO" if node.startswith("LABO-") else node] += 1
        for reason in a.reviews:
            reviews.append({"r": a.rnsr, "a": a.acronym, "m": reason})
        if any(r.startswith("Aucune tutelle") for r in a.reviews):
            stats["sans_tutelle"] += 1
    labs_json = json.dumps(labs, ensure_ascii=False, separators=(",", ":"))
    lab_rows = _dollar(labs_json)
    stmts += [
        (
            "create temp table tmp_labs on commit drop as select * from jsonb_to_recordset("
            f"{lab_rows}) as x(r text, a text, n text, p text[], i boolean)"
        ),
        (
            "insert into perimeter_node (establishment_code, node_code, scale_code, label) "
            f"select {_q(code)}, 'LABO-' || r, 'LABO', a from tmp_labs on conflict do nothing"
        ),
        (
            "insert into organization (org_id, kind, name, acronym, rnsr, is_active) "
            "select 'rnsr:' || r, 'structure_recherche', n, a, r, i from tmp_labs on conflict (org_id) do nothing"
        ),
        (
            "insert into org_perimeter (establishment_code, org_id, node_code, assigned_by) "
            f"select {_q(code)}, 'rnsr:' || r, unnest(p), {_q(SOURCE_REF)} from tmp_labs on conflict do nothing"
        ),
    ]
    if reviews:
        review_rows = _dollar(json.dumps(reviews, ensure_ascii=False, separators=(",", ":")))
        stmts.append(
            "insert into review_queue (kind, ref, reason) select 'perimetre_ambigu', "
            f"jsonb_build_object('establishment_code', {_q(code)}, 'rnsr', r, 'libelle_court', a, "
            f"'source', {_q(SOURCE_ID)}), m from jsonb_to_recordset({review_rows}) as x(r text, a text, m text)"
        )
    stats["revues"] = len(reviews)
    stats["noeuds"] = len(nodes) + stats["structures_chargees"]
    stats["rattachements"] = sum(len(lab["p"]) for lab in labs)
    return ";\n\n".join(stmts) + ";\n", stats
