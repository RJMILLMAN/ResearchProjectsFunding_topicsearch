"""Chargement des fichiers de configuration versionnés (../config/*.yaml)."""
from __future__ import annotations

from functools import lru_cache
from pathlib import Path

import yaml

REPO_ROOT = Path(__file__).resolve().parents[3]
CONFIG_DIR = REPO_ROOT / "config"
VALID_LOTS = ("lot-1", "lot-2", "lot-3", "hors-perimetre")


def _load(name: str) -> dict:
    return yaml.safe_load((CONFIG_DIR / name).read_text(encoding="utf-8"))


@lru_cache
def sources() -> list[dict]:
    return _load("sources.yaml")["sources"]


@lru_cache
def funders() -> list[dict]:
    return _load("financeurs.yaml")["financeurs"]


@lru_cache
def perimeters() -> dict:
    return _load("perimetres.yaml")


def perimeters_tutelles() -> dict:
    """Périmètres par tutelles chargés en base depuis le 17/12/2026 (révision de D-41)."""
    return _load("perimetres_tutelles.yaml")


def source(source_id: str) -> dict:
    for s in sources():
        if s["id"] == source_id:
            return s
    raise KeyError(f"Source inconnue : {source_id} (voir config/sources.yaml)")
