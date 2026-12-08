"""Connexion à la base PostgreSQL (Neon, décision D-01).

Les chaînes de connexion viennent uniquement de l'environnement :

- ``DATABASE_URL`` : connexion **mutualisée** (hôte ``-pooler``, PgBouncer en mode
  transaction). Pour les requêtes courtes de l'application.
- ``DATABASE_URL_UNPOOLED`` : connexion **directe**. Pour le pipeline : DDL du schéma,
  ``COPY``, tables temporaires, ``SET``, transactions longues.

En local, ``neon env pull`` écrit ces variables dans ``.env.local`` à la racine du
dépôt ; ce module le lit sans écraser les variables déjà définies. En CI, elles
viennent des secrets GitHub. Une chaîne de connexion n'est jamais affichée ni
journalisée : utiliser :func:`redact` dans tout message.
"""
from __future__ import annotations

import os
import re
from pathlib import Path
from typing import TYPE_CHECKING

from rpf.config import REPO_ROOT

if TYPE_CHECKING:
    import psycopg

ENV_FILES = (".env.local", ".env")
POOLED_VAR = "DATABASE_URL"
DIRECT_VAR = "DATABASE_URL_UNPOOLED"

_URL_RE = re.compile(r"postgres(?:ql)?://\S+")


def redact(text: str) -> str:
    """Masque toute chaîne de connexion présente dans ``text``."""
    return _URL_RE.sub("postgresql://***", text)


def load_env_files(root: Path | None = None) -> None:
    """Charge ``.env.local`` puis ``.env`` sans écraser l'environnement existant."""
    root = REPO_ROOT if root is None else root
    for name in ENV_FILES:
        path = root / name
        if not path.is_file():
            continue
        for line in path.read_text(encoding="utf-8").splitlines():
            line = line.strip()
            if not line or line.startswith("#") or "=" not in line:
                continue
            key, _, value = line.removeprefix("export ").partition("=")
            key, value = key.strip(), value.strip()
            if len(value) >= 2 and value[0] == value[-1] and value[0] in "'\"":
                value = value[1:-1]
            os.environ.setdefault(key, value)


def database_url(*, pooled: bool = False) -> str:
    """Retourne la chaîne de connexion demandée.

    Par défaut (pipeline) : connexion directe, avec repli sur ``DATABASE_URL`` si la
    variable directe est absente (Postgres hors Neon, par exemple).
    """
    load_env_files()
    order = (POOLED_VAR,) if pooled else (DIRECT_VAR, POOLED_VAR)
    for var in order:
        url = os.environ.get(var, "").strip()
        if url:
            return url
    raise RuntimeError(
        f"Aucune chaîne de connexion : définir {' ou '.join(order)} "
        "(`neon env pull` en local, secret GitHub en CI ; voir .env.example)."
    )


def connect(*, pooled: bool = False, **kwargs) -> psycopg.Connection:
    """Ouvre une connexion psycopg (extra ``db`` : ``pip install -e "pipeline[db]"``)."""
    try:
        import psycopg
    except ImportError as exc:  # pragma: no cover
        raise RuntimeError('psycopg manquant : pip install -e "pipeline[db]"') from exc
    kwargs.setdefault("application_name", "rpf-pipeline")
    kwargs.setdefault("connect_timeout", 15)
    try:
        return psycopg.connect(database_url(pooled=pooled), **kwargs)
    except psycopg.Error as exc:
        raise RuntimeError(f"Connexion impossible : {redact(str(exc))}") from None
