"""Normalisation des identifiants de financement (clés de dédoublonnage).

Règles : ../../../../docs/dedoublonnage.md
"""
from __future__ import annotations

import re

ANR_DOI_PREFIX = "10.67599/"   # DOI de projets ANR (Crossref)
EU_DOI_PREFIX = "10.3030/"     # DOI de projets CORDIS
EU_FUNDERS = {"EC", "ERC", "MSCA", "EIC", "H2020", "HE", "FP7"}

_ANR_FULL = re.compile(r"ANR[\s_\-]*(\d{2})[\s_\-]*([A-Z0-9]{2,6})[\s_\-]*(\d{4})(?:[\s_\-]+(\d{2}))?$")
_ANR_COMPACT = re.compile(r"ANR(\d{2})([A-Z0-9]{4})(\d{4})(\d{2})?$")
_DOI = re.compile(r"^(?:https?://(?:dx\.)?doi\.org/|doi:)?(10\.\d{4,9}/\S+)$", re.IGNORECASE)


class GrantIdError(ValueError):
    """Identifiant impossible à normaliser : l'enregistrement part en file de revue."""


def strip_doi(value: str) -> tuple[str | None, str]:
    """Retourne (prefixe_doi, suffixe) si value est un DOI, sinon (None, value)."""
    m = _DOI.match(value.strip())
    if not m:
        return None, value.strip()
    doi = m.group(1)
    prefix, _, suffix = doi.partition("/")
    return prefix + "/", suffix


def normalize_anr(raw: str) -> str:
    _, value = strip_doi(raw)
    v = value.upper().strip()
    m = _ANR_FULL.match(v) or _ANR_COMPACT.match(re.sub(r"[\s_\-]", "", v))
    if not m:
        raise GrantIdError(f"Code ANR non reconnu : {raw!r}")
    year, prog, num, suffix = m.groups()
    code = f"ANR-{year}-{prog}-{num}"
    return f"{code}-{suffix}" if suffix else code


def normalize_eu(raw: str) -> str:
    _, value = strip_doi(raw)
    digits = re.sub(r"\D", "", value).lstrip("0")
    if not 5 <= len(digits) <= 9:
        raise GrantIdError(f"Numéro de convention UE non reconnu : {raw!r}")
    return digits


def normalize_generic(raw: str) -> str:
    v = re.sub(r"\s+", " ", raw.strip()).upper()
    if not v:
        raise GrantIdError("Identifiant vide")
    return v


def infer_funder_from_doi(raw: str) -> str | None:
    prefix, _ = strip_doi(raw)
    return {ANR_DOI_PREFIX: "ANR", EU_DOI_PREFIX: "EC"}.get(prefix or "")


def normalize_grant_id(funder_id: str, raw: str) -> str:
    f = funder_id.upper()
    if f == "ANR":
        return normalize_anr(raw)
    if f in EU_FUNDERS:
        return normalize_eu(raw)
    return normalize_generic(raw)


def canonical_funder(funder_id: str) -> str:
    """Les sous-programmes UE partagent la même numérotation de conventions : clé financeur unique EC."""
    f = funder_id.upper()
    return "EC" if f in EU_FUNDERS else f


def project_key(funder_id: str, raw: str) -> str:
    return f"{canonical_funder(funder_id)}:{normalize_grant_id(funder_id, raw)}"
