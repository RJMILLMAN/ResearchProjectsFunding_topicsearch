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


def cmd_referentiel_perimetre(args: argparse.Namespace) -> None:
    from pathlib import Path

    from rpf.link import referentiel

    rows = referentiel.read_source(Path(args.source))
    sql, stats = referentiel.build_sql(rows, config.perimeters(), referentiel.load_rnsr_complement())
    out = Path(args.sortie)
    out.parent.mkdir(parents=True, exist_ok=True)
    out.write_text(sql, encoding="utf-8")
    print(f"{len(rows)} lignes lues ({referentiel.SOURCE_REF}), script écrit : {out}")
    for key, value in sorted(stats.items()):
        print(f"  {key:<32} {value}")


def cmd_referentiel_financeurs(args: argparse.Namespace) -> None:
    from pathlib import Path

    from rpf.link import funders

    sql, stats = funders.build_sql(config.funders())
    out = Path(args.sortie)
    out.parent.mkdir(parents=True, exist_ok=True)
    out.write_text(sql, encoding="utf-8")
    print(f"{stats['financeurs']} financeurs canoniques, {stats['alias']} alias, script écrit : {out}")
    print(f"Empreinte attendue : {funders.fingerprint(funders.funder_rows(config.funders()))}")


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
    r = sub.add_parser("referentiel", help="référentiels (périmètres, financeurs)")
    rsub = r.add_subparsers(dest="ref_cmd", required=True)
    rp = rsub.add_parser("perimetre", help="script SQL du périmètre UPSACLAY (M1.2, source S56)")
    rp.add_argument(
        "--source", required=True, help="chemin local de data/export/cdp/laboratoires.csv (OpenAlex-PartenairePrive)"
    )
    rp.add_argument("--sortie", default="data/staging/perimetre_UPSACLAY.sql")
    rp.set_defaults(func=cmd_referentiel_perimetre)
    rf = rsub.add_parser("financeurs", help="script SQL de la table funder (M1.3, config/financeurs.yaml)")
    rf.add_argument("--sortie", default="data/staging/financeurs.sql")
    rf.set_defaults(func=cmd_referentiel_financeurs)
    for name in ("ingest", "dedup", "link", "coverage"):
        q = sub.add_parser(name, help="(M2) non implémenté")
        q.add_argument("--source")
        q.set_defaults(func=cmd_not_ready)
    args = ap.parse_args()
    args.func(args)


if __name__ == "__main__":
    main()
