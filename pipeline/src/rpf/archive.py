"""Archives des fichiers bruts (D-13, M2.8) : copies compressées jointes à une version GitHub par l'ingestion.

- Un fichier déjà compressé (.gz, .zip, .parquet) est copié tel quel ; les autres sont compressés en gzip.
- Le dépôt est public : un fichier qui contient des colonnes nominatives (responsables scientifiques des fichiers
  partenaires de l'ANR) est archivé sans ces colonnes, en CSV ; le manifeste d'archive le signale, avec l'empreinte
  du fichier d'origine.
- Nom d'archive : <source>-<fichier>, pour éviter les collisions entre une source et ses compléments.
"""
from __future__ import annotations

import csv
import gzip
import hashlib
import io
import json
import shutil
from pathlib import Path

from rpf.connectors.anr import PERSONAL_COLUMNS, read_table

COMPRESSED = (".gz", ".zip", ".parquet")


def _header(path: Path) -> list[str]:
    if path.suffix == ".xlsx":
        import openpyxl

        rows = openpyxl.load_workbook(path, read_only=True).worksheets[0].iter_rows(values_only=True)
        return [str(h) for h in next(rows)]
    if path.suffix == ".csv":
        with path.open(encoding="utf-8-sig", newline="") as f:
            return next(csv.reader(f, delimiter=";"))
    return []


def archive_name(raw_file: Path) -> str:
    """Nom du fichier dans la version GitHub (raw_file est sous data/raw/<source>/<date>/)."""
    name = f"{raw_file.parent.parent.name}-{raw_file.name}"
    if raw_file.suffix in COMPRESSED:
        return name
    if raw_file.suffix == ".xlsx" and PERSONAL_COLUMNS & set(_header(raw_file)):
        return name[: -len(".xlsx")] + ".csv.gz"
    return name + ".gz"


def archive_dir(raw_root: Path, out: Path) -> list[dict]:
    """Prépare les archives de tous les fichiers sous raw_root ; renvoie le manifeste d'archive."""
    out.mkdir(parents=True, exist_ok=True)
    entries = []
    for f in sorted(p for p in raw_root.rglob("*") if p.is_file()):
        target = out / archive_name(f)
        removed = sorted(PERSONAL_COLUMNS & set(_header(f))) if f.suffix in (".csv", ".xlsx") else []
        if f.suffix in COMPRESSED:
            shutil.copyfile(f, target)
        elif removed:
            rows = read_table(f)
            first = next(rows, None)
            buf = io.StringIO()
            if first is not None:
                w = csv.DictWriter(buf, fieldnames=list(first), delimiter=";", lineterminator="\n")
                w.writeheader()
                w.writerow(first)
                w.writerows(rows)
            with gzip.open(target, "wt", encoding="utf-8") as g:
                g.write(buf.getvalue())
        else:
            with f.open("rb") as src, gzip.open(target, "wb", compresslevel=9) as g:
                shutil.copyfileobj(src, g)
        entries.append({"fichier": str(f.relative_to(raw_root)), "archive": target.name,
                        "sha256_origine": hashlib.sha256(f.read_bytes()).hexdigest(),
                        "colonnes_retirees": removed})
    (out / "archives.json").write_text(json.dumps(entries, ensure_ascii=False, indent=1), encoding="utf-8")
    return entries
