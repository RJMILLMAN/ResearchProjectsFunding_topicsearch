"""Interface commune des connecteurs de sources."""
from __future__ import annotations

from abc import ABC, abstractmethod
from collections.abc import Iterable
from pathlib import Path

from rpf import config
from rpf.models import ProjectRecord


class Connector(ABC):
    """Un connecteur = une entrée de config/sources.yaml.

    fetch_raw()  : télécharge vers data/raw/<source_id>/<date>/ (idempotent, ne modifie rien d'autre)
    to_staging() : lit le brut et produit des ProjectRecord au schéma commun
    """

    source_id: str

    def __init__(self, raw_dir: Path) -> None:
        self.meta = config.source(self.source_id)
        self.raw_dir = raw_dir / self.source_id

    @abstractmethod
    def fetch_raw(self) -> Path: ...

    @abstractmethod
    def to_staging(self, raw_path: Path) -> Iterable[ProjectRecord]: ...
