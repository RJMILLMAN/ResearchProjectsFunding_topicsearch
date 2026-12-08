"""Interface en ligne de commande : rpf <commande>."""
from __future__ import annotations

import argparse

from rpf import config


def cmd_sources(args: argparse.Namespace) -> None:
    for s in config.sources():
        if args.lot and s["lot"] != args.lot:
            continue
        print(f"{s['id']}  {s['lot']:<15} P{s['priorite']}  {s['nom']}")


def cmd_db_check(args: argparse.Namespace) -> None:
    from rpf import db

    try:
        with db.connect(pooled=args.pooled) as conn:
            row = conn.execute(
                "select current_database(), current_user, split_part(version(), ' ', 2)"
            ).fetchone()
    except RuntimeError as exc:
        raise SystemExit(str(exc)) from None
    kind = "mutualisée" if args.pooled else "directe"
    print(f"Connexion {kind} OK : base {row[0]}, rôle {row[1]}, PostgreSQL {row[2]}")


def cmd_not_ready(args: argparse.Namespace) -> None:
    raise SystemExit(f"« {args.cmd} » n'est pas encore implémenté (voir todo-list.md, jalon M2).")


def main() -> None:
    ap = argparse.ArgumentParser(prog="rpf", description="Projets de recherche financés, Université Paris-Saclay")
    sub = ap.add_subparsers(dest="cmd", required=True)
    p = sub.add_parser("sources", help="lister les sources du catalogue")
    p.add_argument("--lot", choices=config.VALID_LOTS)
    p.set_defaults(func=cmd_sources)
    d = sub.add_parser("db", help="base de données (Neon)")
    dsub = d.add_subparsers(dest="db_cmd", required=True)
    c = dsub.add_parser("check", help="tester la connexion sans afficher la chaîne")
    c.add_argument("--pooled", action="store_true", help="connexion mutualisée (DATABASE_URL)")
    c.set_defaults(func=cmd_db_check)
    for name in ("ingest", "dedup", "link", "coverage"):
        q = sub.add_parser(name, help="(M2) non implémenté")
        q.add_argument("--source")
        q.set_defaults(func=cmd_not_ready)
    args = ap.parse_args()
    args.func(args)


if __name__ == "__main__":
    main()
