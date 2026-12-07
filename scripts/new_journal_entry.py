"""Crée une nouvelle entrée de journal et l'ajoute à l'index journal.md.

Usage : python scripts/new_journal_entry.py "titre court" [--date AAAA-MM-JJ]

L'entrée est créée dans journal/NNNN_AAAA-MM-JJ_slug.md à partir du gabarit
journal/_TEMPLATE.md. Le numéro NNNN est le suivant dans la séquence.
Le message de commit associé doit se terminer par la ligne « Journal: NNNN ».
"""
from __future__ import annotations

import argparse
import datetime as dt
import re
import unicodedata
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
JDIR = ROOT / "journal"
INDEX = ROOT / "journal.md"
TEMPLATE = JDIR / "_TEMPLATE.md"
MARKER = "<!-- nouvelles entrées au-dessus de cette ligne -->"


def slugify(text: str) -> str:
    text = unicodedata.normalize("NFKD", text).encode("ascii", "ignore").decode()
    return re.sub(r"[^a-z0-9]+", "-", text.lower()).strip("-")[:50]


def next_number() -> int:
    nums = [int(p.name[:4]) for p in JDIR.glob("[0-9][0-9][0-9][0-9]_*.md")]
    return max(nums, default=0) + 1


def main() -> None:
    ap = argparse.ArgumentParser()
    ap.add_argument("titre")
    ap.add_argument("--date", default=dt.datetime.now(tz=dt.UTC).date().isoformat())
    args = ap.parse_args()

    n = next_number()
    name = f"{n:04d}_{args.date}_{slugify(args.titre)}.md"
    body = TEMPLATE.read_text(encoding="utf-8")
    body = body.replace("{{NUM}}", f"{n:04d}").replace("{{DATE}}", args.date).replace("{{TITRE}}", args.titre)
    (JDIR / name).write_text(body, encoding="utf-8")

    index = INDEX.read_text(encoding="utf-8")
    row = f"| [{n:04d}](journal/{name}) | {args.date} | {args.titre} |\n"
    if MARKER not in index:
        raise SystemExit(f"Marqueur absent de {INDEX.name} : {MARKER}")
    INDEX.write_text(index.replace(MARKER, row + MARKER), encoding="utf-8")
    print(f"journal/{name} créé ; pied de commit : Journal: {n:04d}")


if __name__ == "__main__":
    main()
