"""Requêtes thématiques versionnées (config/requetes/*.yaml), décision D-17.

Une requête est un ensemble de blocs ; chaque bloc porte deux listes de termes : les termes cherchés
dans le titre et les mots-clés, et les expressions, plus strictes, cherchées dans le résumé.
L'application aux projets (recherche plein texte) relève de M2.7 et M3 ; ce module ne fait que
charger la définition et en calculer l'empreinte, pour qu'aucune modification ne passe inaperçue.
"""
from __future__ import annotations

import hashlib
import json
from dataclasses import dataclass

import yaml

from rpf.config import CONFIG_DIR

QUERY_DIR = CONFIG_DIR / "requetes"


@dataclass(frozen=True)
class Block:
    code: str
    label: str
    circle: str
    title_terms: tuple[str, ...]
    abstract_terms: tuple[str, ...]


@dataclass(frozen=True)
class ThematicQuery:
    code: str
    label: str
    definition_source: str
    blocks: tuple[Block, ...]

    def fingerprint(self) -> str:
        """SHA-256 des blocs et de leurs termes, dans l'ordre du fichier."""
        canon = [[b.code, b.circle, list(b.title_terms), list(b.abstract_terms)] for b in self.blocks]
        return hashlib.sha256(json.dumps(canon, ensure_ascii=False).encode()).hexdigest()


def load_query(code: str) -> ThematicQuery:
    data = yaml.safe_load((QUERY_DIR / f"{code}.yaml").read_text(encoding="utf-8"))
    blocks = tuple(
        Block(b["code"], b["libelle"], b["cercle"], tuple(b["termes_titre"]), tuple(b["termes_resume"]))
        for b in data["blocs"]
    )
    return ThematicQuery(data["code"], data["libelle"], data["source_definition"], blocks)
