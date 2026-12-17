"""Interface en ligne de commande : rpf <commande>."""
from __future__ import annotations

import argparse
from pathlib import Path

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


def cmd_referentiel_tutelles(args: argparse.Namespace) -> None:
    """Périmètres par tutelles (révision de D-41, 17/12/2026) : fichier de classement interne."""
    from pathlib import Path

    from rpf.link import institutions
    from rpf.link import referentiel_tutelles as tut

    conf = config.perimeters_tutelles()
    labs, stats = tut.laboratoires(tut.lire(Path(args.source)), conf)
    out = Path(args.sortie)
    out.parent.mkdir(parents=True, exist_ok=True)
    out.write_text(tut.build_sql(labs, conf, institutions.load()), encoding="utf-8")
    detail = ", ".join(f"{k} {v}" for k, v in sorted(stats.items()))
    print(f"{len(labs)} laboratoires chargés ({tut.SOURCE_REF}), {detail}")
    print(f"Script écrit : {out}")


def cmd_referentiel_iso(args: argparse.Namespace) -> None:
    """(D-41) Périmètre iso : laboratoires du référentiel des unités transmis le 16/12/2026 (fichier interne)."""
    from pathlib import Path

    from rpf.link import referentiel_iso as iso

    rows = iso.lire(Path(args.source))
    opt = iso.Options(unites_propres_ua=args.unites_propres_ua, unites_fermees=args.unites_fermees)
    from rpf.link import successions

    succ = successions.load() if successions.SUCCESSIONS.exists() else None
    affs, stats = iso.affectations(rows, config.perimeters(), opt, succ)
    out = Path(args.sortie)
    out.parent.mkdir(parents=True, exist_ok=True)
    out.write_text(iso.build_sql(affs), encoding="utf-8")
    print(f"{len(rows)} lignes lues ({iso.SOURCE_REF}), options {opt}, script écrit : {out}")
    for key, value in sorted(stats.items()):
        print(f"  {key:<32} {value}")
    print("Ensuite : rpf link, rpf db refresh, rpf requetes appliquer")


def cmd_referentiel_financeurs(args: argparse.Namespace) -> None:
    from pathlib import Path

    from rpf.link import funders

    sql, stats = funders.build_sql(config.funders())
    out = Path(args.sortie)
    out.parent.mkdir(parents=True, exist_ok=True)
    out.write_text(sql, encoding="utf-8")
    print(f"{stats['financeurs']} financeurs canoniques, {stats['alias']} alias, script écrit : {out}")
    print(f"Empreinte attendue : {funders.fingerprint(funders.funder_rows(config.funders()))}")


def cmd_referentiel_institutions(args: argparse.Namespace) -> None:
    from pathlib import Path

    from rpf.link import institutions

    nodes = {n["code"] for e in config.perimeters()["echelles"] for n in e.get("noeuds", [])}
    data = institutions.load()
    stmts, stats = institutions.build_sql(data, nodes)
    out = Path(args.sortie)
    out.parent.mkdir(parents=True, exist_ok=True)
    out.write_text(";\n\n".join(stmts) + ";\n", encoding="utf-8")
    print(", ".join(f"{k} {v}" for k, v in sorted(stats.items())) + f" ; script écrit : {out}")
    print(f"Empreinte attendue : {institutions.fingerprint(data)}")


def cmd_referentiel_dispositifs(args: argparse.Namespace) -> None:
    from pathlib import Path

    from rpf.link import funders, instruments

    if args.construire:
        if not (args.anr01 and args.anr02 and args.cordis_he):
            raise SystemExit("--construire demande --anr01, --anr02 et --cordis-he")
        rows = instruments.build_seed(Path(args.anr01), Path(args.anr02), Path(args.cordis_he))
        instruments.write_seed(rows)
        print(f"{len(rows)} dispositifs écrits dans {instruments.SEED}")
    if args.pcri_h2020:
        parts = instruments.build_h2020_parts(Path(args.pcri_h2020))
        instruments.write_seed(instruments.merge_h2020_parts(instruments.load_seed(), parts))
        print(f"{len(parts)} parties de programme Horizon 2020 écrites dans {instruments.SEED}")
    from rpf.link import libelles

    # Libellés lisibles (D-29) : appliqués au script SQL seulement, le référentiel garde les codes bruts
    rows = libelles.apply(instruments.load_seed(), libelles.load())
    funder_ids = {r["funder_id"] for r in funders.funder_rows(config.funders())}
    instruments.validate(rows, funder_ids, instruments.alias_instruments(config.funders()))
    out = Path(args.sortie)
    out.parent.mkdir(parents=True, exist_ok=True)
    out.write_text(";\n\n".join(instruments.build_sql(rows)) + ";\n", encoding="utf-8")
    print(f"{len(rows)} dispositifs, script écrit : {out}")
    print(f"Empreinte attendue : {instruments.fingerprint(rows)}")


def cmd_not_ready(args: argparse.Namespace) -> None:
    raise SystemExit(f"« {args.cmd} » n'est pas encore implémenté (voir todo-list.md, jalon M2).")


def _scanr_structures(args: argparse.Namespace) -> list[str]:
    """Structures du périmètre pour scanR : établissements du site + RNSR des laboratoires (fichier ou base)."""
    import csv
    from pathlib import Path

    from rpf.connectors import scanr

    if args.structures:
        with Path(args.structures).open(encoding="utf-8") as f:
            labs = [r["rnsr"] for r in csv.DictReader(f) if r.get("rnsr")]
    else:
        labs = scanr.perimeter_lab_ids()
    return scanr.local_establishment_ids() + labs


def cmd_ingest(args: argparse.Namespace) -> None:
    """Téléchargement (ou relecture d'un dossier brut) puis normalisation vers le staging, sans écriture en base."""
    import json
    from pathlib import Path

    from rpf.ingest import CONNECTORS, preparer

    if args.source not in CONNECTORS:
        raise SystemExit(f"Pas de connecteur pour {args.source} (disponibles : {', '.join(sorted(CONNECTORS))}).")
    structures = _scanr_structures(args) if args.source == "S01" and not args.depuis else None
    _, report = preparer(args.source, Path(args.raw_dir), Path(args.sortie),
                         depuis=Path(args.depuis) if args.depuis else None,
                         complement=Path(args.complement) if args.complement else None,
                         structure_ids=structures, sans_complement=args.sans_complement)
    print(json.dumps(report, ensure_ascii=False, indent=1))


def _latest(path: Path) -> Path:
    dirs = sorted(d for d in path.iterdir() if d.is_dir())
    if not dirs:
        raise SystemExit(f"Aucun dossier dans {path}")
    return dirs[-1]


def cmd_referentiel_libelles(args: argparse.Namespace) -> None:
    """(D-29) Table des libellés lisibles des dispositifs : règle AAPG, lexique S61, table sourcée."""
    from pathlib import Path

    from rpf.link import instruments, libelles

    seed = instruments.load_seed()
    s61_text = None
    if args.s61:
        s61_text = Path(args.s61).read_text(encoding="utf-8")
    elif args.telecharger:
        import httpx

        from rpf.connectors.anr_aapg import EXPORT_URL

        r = httpx.get(EXPORT_URL.format(libelles.S61_DATASET), timeout=120, follow_redirects=True)
        r.raise_for_status()
        s61_text = r.text
    if s61_text is not None:
        print("S61 :", libelles.from_s61(s61_text, seed)[1])
    rows = libelles.build(seed, s61_text, libelles.load())
    libelles.write(rows)
    by = {}
    for r in rows:
        by[r["methode"]] = by.get(r["methode"], 0) + 1
    print(f"{len(rows)} libellés écrits dans {libelles.LIBELLES} : {by}")
    if args.afficher:
        print(libelles.LIBELLES.read_text(encoding="utf-8"))


def cmd_referentiel_successions(args: argparse.Namespace) -> None:
    """(D-31) Table nationale des successions de structures du RNSR (S48)."""
    from collections import Counter
    from pathlib import Path

    from rpf.link import successions

    if args.fichier:
        text = Path(args.fichier).read_text(encoding="utf-8")
    elif args.telecharger:
        import httpx

        r = httpx.get(successions.EXPORT_URL, timeout=300, follow_redirects=True)
        r.raise_for_status()
        text = r.text
    else:
        raise SystemExit("--telecharger ou --fichier")
    rows = successions.from_export(text)
    successions.write(rows)
    print(f"{len(rows)} successions écrites dans {successions.SUCCESSIONS}")
    print("Par type :", dict(Counter(r["type_de_succession"] for r in rows)))
    print("Chaînes (structure fermée, descendant) :", len(successions.descendants(rows)))
    print("Successions à plusieurs successeurs, non suivies :", len(successions.ambigues(rows)))
    if args.afficher:
        print(successions.SUCCESSIONS.read_text(encoding="utf-8"))


def cmd_referentiel_alias(args: argparse.Namespace) -> None:
    """Table d'alias des noms sans identifiant (D-26) : ROR, noms officiels et variantes fréquentes."""
    from rpf.link import aliases

    stats = aliases.main_build(Path(args.ror) if args.ror else None)
    print(f"{stats['alias']} alias écrits dans {aliases.OUT} ; ambigus écartés : {stats['ecartes_ambigus']}")


def cmd_load(args: argparse.Namespace) -> None:
    """Charge le staging d'une source en base (M2.4), en une transaction."""
    import json

    from rpf import db, load

    staging = Path(args.staging) if args.staging else _latest(Path(args.sortie) / args.source)
    report = json.loads((staging / "rapport.json").read_text(encoding="utf-8"))
    raw = Path(args.brut) if args.brut else Path(report["brut"])
    try:
        with db.connect() as conn:
            stats = load.load(conn, args.source, staging, raw, release_tag=args.version,
                              france_only=not args.tous_les_projets_ue)
    except RuntimeError as exc:
        raise SystemExit(str(exc)) from None
    print(json.dumps(stats, ensure_ascii=False, indent=1))


def cmd_controle_volumes(args: argparse.Namespace) -> None:
    """(M4.3, D-38) Contrôle des volumes avant chargement : code de sortie 1 si un seuil est franchi."""
    from rpf import controle, db

    staging = {s: _latest(Path(args.sortie) / s) for s in args.source}
    with db.connect() as conn:
        res = controle.controler(conn, staging, france_only=not args.tous_les_projets_ue)
    texte = controle.rendre(res)
    print(texte)
    if args.resume:
        with Path(args.resume).open("a", encoding="utf-8") as f:
            f.write("## Contrôle des volumes avant chargement (D-38)\n\n" + texte + "\n")
    if res["anomalies"]:
        raise SystemExit(1)


def cmd_archive(args: argparse.Namespace) -> None:
    """Prépare les archives des fichiers bruts pour une version GitHub (D-13, M2.8)."""
    from rpf.archive import archive_dir

    entries = archive_dir(Path(args.brut), Path(args.sortie))
    removed = sum(1 for e in entries if e["colonnes_retirees"])
    print(f"{len(entries)} fichiers archivés dans {args.sortie} ({removed} sans leurs colonnes nominatives)")


def cmd_dedup(args: argparse.Namespace) -> None:
    """Doublons probables proposés en revue (M2.5), jamais fusionnés."""
    import json

    from rpf import db
    from rpf.dedup import probable

    try:
        with db.connect() as conn:
            print(json.dumps(probable.detect(conn), ensure_ascii=False))
    except RuntimeError as exc:
        raise SystemExit(str(exc)) from None


# Vues matérialisées de l'application, à rafraîchir après chaque rattachement (D-30, migration 0003)
APP_MATVIEWS = ["app_recherche"]


def cmd_db_refresh(args: argparse.Namespace) -> None:
    """Rafraîchit les vues matérialisées de l'application ; ignore celles qui n'existent pas encore."""
    from rpf import db

    try:
        with db.connect() as conn:
            for view in APP_MATVIEWS:
                if conn.execute("select to_regclass(%s)", (view,)).fetchone()[0] is None:
                    print(f"{view} : absente, ignorée")
                    continue
                conn.execute(f"refresh materialized view concurrently {view}")
                n = conn.execute(f"select count(*) from {view}").fetchone()[0]
                print(f"{view} : rafraîchie, {n} lignes")
    except RuntimeError as exc:
        raise SystemExit(str(exc)) from None


def cmd_requetes_appliquer(args: argparse.Namespace) -> None:
    """(M3.7, D-17) Projets des requêtes versionnées écrits en base pour l'application."""
    import json

    from rpf import db, requetes

    codes = args.code or requetes.codes()
    try:
        with db.connect() as conn:
            for code in codes:
                print(json.dumps(requetes.ecrire(conn, code), ensure_ascii=False))
    except RuntimeError as exc:
        raise SystemExit(str(exc)) from None


def cmd_rapport_couverture(args: argparse.Namespace) -> None:
    """(M2.7) Rapport de couverture du lot 1, en Markdown."""
    from datetime import UTC, datetime
    from pathlib import Path

    from rpf import db, rapport

    try:
        with db.connect() as conn:
            texte = rapport.rendre(rapport.mesurer(conn), datetime.now(UTC).strftime("%d/%m/%Y"))
    except RuntimeError as exc:
        raise SystemExit(str(exc)) from None
    if args.sortie:
        Path(args.sortie).write_text(texte, encoding="utf-8")
    print(texte)


def cmd_link(args: argparse.Namespace) -> None:
    """Rattachement des participations par identifiant exact et file de revue (M2.6, D-21)."""
    import json

    from rpf import db
    from rpf.link import participations

    try:
        with db.connect() as conn:
            print(json.dumps(participations.link(conn), ensure_ascii=False, indent=1, default=str))
    except RuntimeError as exc:
        raise SystemExit(str(exc)) from None


def cmd_themes_openalex(args: argparse.Namespace) -> None:
    """(D-32) Thèmes des projets dans la taxonomie OpenAlex (S63), méthode crisalid-taxi (S64), modèle local (S65)."""
    import json
    import os

    from rpf import db, topics

    cfg = topics.parametres()
    seuil = args.seuil if args.seuil is not None else cfg.get("seuil")
    if args.ecrire and seuil is None:
        raise SystemExit("--ecrire demande un seuil calibré (config/themes.yaml ou --seuil)")
    themes = topics.telecharger_taxonomie(os.environ.get("CONTACT_EMAIL"))
    print(f"Taxonomie OpenAlex : {len(themes)} thèmes")
    # Lecture puis fermeture : le calcul dure plusieurs dizaines de minutes et Neon coupe
    # une connexion restée ouverte dans une transaction inactive (run 49676978861).
    try:
        with db.connect() as conn:
            projets = topics.lire_projets(conn)
    except RuntimeError as exc:
        raise SystemExit(str(exc)) from None
    print(f"Projets à classer : {len(projets)}")
    res = topics.classer(projets, themes, cfg["modele"], k=cfg.get("candidats", 5))
    dist = json.dumps(topics.distribution(res), ensure_ascii=False)
    print("Distribution du meilleur score par projet :", dist)
    if seuil is not None:
        for s in sorted({round(seuil - 0.02, 3), seuil, round(seuil + 0.02, 3)}):
            n = sum(1 for r in res.values() if r and r[0][1] >= s)
            print(f"Seuil {s} : {n} projets classés sur {len(res)}")
    par_p = {p.project_id: p for p in projets}
    par_t = {t.topic_id: t for t in themes}
    ech = topics.echantillon(res, par_p, par_t, cfg.get("echantillon", 40))
    print("Échantillon à relire (CSV) :")
    print(ech)
    if os.environ.get("GITHUB_STEP_SUMMARY"):
        with open(os.environ["GITHUB_STEP_SUMMARY"], "a", encoding="utf-8") as f:
            f.write("## Thèmes des projets (D-32)\n\n```\n" + ech + "```\n")
    if args.ecrire:
        retenus = {pid: topics.choisir(r, seuil, cfg.get("max_themes", 3)) for pid, r in res.items()}
        retenus = {k: v for k, v in retenus.items() if v}
        version = topics.version_modele(cfg["modele"], seuil, cfg.get("max_themes", 3))
        try:
            with db.connect() as conn:
                print(json.dumps(topics.ecrire(conn, themes, retenus, version), ensure_ascii=False))
        except RuntimeError as exc:
            raise SystemExit(str(exc)) from None


def cmd_themes_traduire(args: argparse.Namespace) -> None:
    """D-34 : traduction en français des libellés des thèmes OpenAlex par un modèle servi par ILaaS (S66)."""
    import os

    from rpf import db, llm, topics, traduction

    cfg = topics.parametres().get("traduction", {})
    modele = args.modele or cfg.get("modele")
    if not modele:
        raise SystemExit("modèle de traduction absent : config/themes.yaml (traduction.modele) ou --modele")
    try:
        with db.connect() as conn:
            themes = traduction.lire_themes(conn, tout=args.tout)
    except RuntimeError as exc:
        raise SystemExit(str(exc)) from None
    if args.limite:
        themes = themes[: args.limite]
    print(f"Thèmes à traduire : {len(themes)} (modèle {modele})")
    try:
        fr = traduction.traduire(themes, modele, taille=cfg.get("lot", 40))
    except llm.ErreurLLM as exc:
        raise SystemExit(str(exc)) from None
    print(f"Traductions gardées : {len(fr)} sur {len(themes)}")
    ech = traduction.echantillon(themes, fr, cfg.get("echantillon", 40))
    print("Échantillon à relire (CSV) :")
    print(ech)
    if os.environ.get("GITHUB_STEP_SUMMARY"):
        with open(os.environ["GITHUB_STEP_SUMMARY"], "a", encoding="utf-8") as f:
            f.write("## Traduction des thèmes (D-34)\n\n```\n" + ech + "```\n")
    if args.ecrire:
        try:
            with db.connect() as conn:
                print(f"Libellés français écrits : {traduction.ecrire(conn, fr)}")
        except RuntimeError as exc:
            raise SystemExit(str(exc)) from None


def cmd_llm_modeles(args: argparse.Namespace) -> None:
    """D-34 : modèles ouverts par la clé ILaaS."""
    from rpf import llm

    try:
        for m in llm.modeles():
            print(m)
    except llm.ErreurLLM as exc:
        raise SystemExit(str(exc)) from None


def cmd_reconstruire(args: argparse.Namespace) -> None:
    """(DoD de M2, D-35) Reconstruction de la base depuis zéro, sur une base vide seulement."""
    import json

    from rpf.reconstruction import ReconstructionError, reconstruire

    try:
        res = reconstruire(Path(args.perimetre_source), Path(args.travail), depuis_version=args.depuis_version,
                           tous_les_projets_ue=args.tous_les_projets_ue,
                           rapport=Path(args.rapport) if args.rapport else None)
    except (ReconstructionError, RuntimeError, ValueError) as exc:
        from rpf.db import redact

        raise SystemExit(f"Reconstruction arrêtée : {redact(str(exc))}") from None
    print("Bilan de la base reconstruite :")
    print(json.dumps(res["bilan"], ensure_ascii=False, indent=1))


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
    rf_ = dsub.add_parser("refresh", help="(D-30) rafraîchir les vues matérialisées de l'application")
    rf_.set_defaults(func=cmd_db_refresh)
    r = sub.add_parser("referentiel", help="référentiels (périmètres, financeurs, institutions, dispositifs)")
    rsub = r.add_subparsers(dest="ref_cmd", required=True)
    rp = rsub.add_parser("perimetre", help="script SQL du périmètre UPSACLAY (M1.2, source S56)")
    rp.add_argument(
        "--source", required=True, help="chemin local de data/export/cdp/laboratoires.csv (OpenAlex-PartenairePrive)"
    )
    rp.add_argument("--sortie", default="data/staging/perimetre_UPSACLAY.sql")
    rp.set_defaults(func=cmd_referentiel_perimetre)
    ri = rsub.add_parser("iso", help="(D-41) script SQL du périmètre iso (référentiel des unités, fichier interne)")
    ri.add_argument("--source", required=True, help="chemin local du référentiel des unités (non versé au dépôt)")
    ri.add_argument("--unites-propres-ua", choices=["exclues", "gardees"], default="exclues",
                    help="unités propres UVSQ / UEVE : exclues (variante A, D-41) ou gardées")
    ri.add_argument("--unites-fermees", action="store_true",
                    help="charger aussi les unités fermées (variante B) ; par défaut non (variante A, D-41)")
    ri.add_argument("--sortie", default="data/staging/perimetre_iso_UPSACLAY.sql")
    ri.set_defaults(func=cmd_referentiel_iso)
    rt = rsub.add_parser("tutelles", help="script SQL des périmètres par tutelles (fichier de classement interne)")
    rt.add_argument("--source", required=True, help="chemin local du fichier de classement (non versé au dépôt)")
    rt.add_argument("--sortie", default="data/staging/perimetre_tutelles_UPSACLAY.sql")
    rt.set_defaults(func=cmd_referentiel_tutelles)
    rf = rsub.add_parser("financeurs", help="script SQL de la table funder (M1.3, config/financeurs.yaml)")
    rf.add_argument("--sortie", default="data/staging/financeurs.sql")
    rf.set_defaults(func=cmd_referentiel_financeurs)
    ri = rsub.add_parser("institutions", help="script SQL des institutions UPSACLAY (M1.4)")
    ri.add_argument("--sortie", default="data/staging/institutions_UPSACLAY.sql")
    ri.set_defaults(func=cmd_referentiel_institutions)
    rd = rsub.add_parser("dispositifs", help="script SQL des dispositifs (M1.5, funding_instruments.csv)")
    rd.add_argument("--construire", action="store_true", help="reconstruire le référentiel depuis les fichiers sources")
    rd.add_argument("--anr01", help="ANR_01 : classeur des projets (S09)")
    rd.add_argument("--anr02", help="ANR_02 : classeur des projets (S10)")
    rd.add_argument("--cordis-he", help="CORDIS : archive cordis-HORIZONprojects-csv.zip (S27)")
    rd.add_argument("--pcri-h2020", help="PCRI H2020 (S29, parquet) : ajoute les parties de programme Horizon 2020")
    rd.add_argument("--sortie", default="data/staging/dispositifs.sql")
    rd.set_defaults(func=cmd_referentiel_dispositifs)
    rl = rsub.add_parser("libelles", help="(D-29) libellés lisibles des dispositifs (AAPG, S61, table sourcée)")
    rl.add_argument("--s61", help="export CSV du lexique des actions France 2030 (S61) déjà téléchargé")
    rl.add_argument("--telecharger", action="store_true", help="télécharger S61 depuis data.anr.fr")
    rl.add_argument("--afficher", action="store_true", help="afficher la table produite (journal d'exécution)")
    rl.set_defaults(func=cmd_referentiel_libelles)
    rs = rsub.add_parser("successions", help="(D-31) successions de structures du RNSR (S48)")
    rs.add_argument("--telecharger", action="store_true", help="télécharger le répertoire RNSR")
    rs.add_argument("--fichier", help="export CSV du répertoire RNSR déjà téléchargé")
    rs.add_argument("--afficher", action="store_true", help="afficher la table produite (journal d'exécution)")
    rs.set_defaults(func=cmd_referentiel_successions)
    ra = rsub.add_parser("alias", help="(D-26) table d'alias des noms sans identifiant")
    ra.add_argument("--ror", help="fiches ROR déjà téléchargées (JSON) ; sinon lecture de l'API ROR")
    ra.set_defaults(func=cmd_referentiel_alias)
    g = sub.add_parser("ingest", help="(M2) télécharger une source et la normaliser vers le staging")
    g.add_argument("--source", required=True)
    g.add_argument("--raw-dir", default="data/raw", help="dossier des fichiers bruts (non versionné)")
    g.add_argument("--depuis", help="dossier brut déjà téléchargé : pas de téléchargement")
    g.add_argument("--sortie", default="data/staging")
    g.add_argument("--complement", help="dossier du complément déjà téléchargé (S60 pour S09, S27 pour S28 à S31)")
    g.add_argument("--structures", help="S01 : CSV avec une colonne rnsr (sinon lecture du périmètre en base)")
    g.add_argument("--sans-complement", action="store_true", help="ne pas appliquer le complément (S60 ou S27)")
    g.set_defaults(func=cmd_ingest)
    ld = sub.add_parser("load", help="(M2.4) charger le staging d'une source en base")
    ld.add_argument("--source", required=True)
    ld.add_argument("--staging", help="dossier de staging (défaut : le plus récent de data/staging/<source>)")
    ld.add_argument("--sortie", default="data/staging")
    ld.add_argument("--brut", help="dossier brut (défaut : celui du rapport de staging)")
    ld.add_argument("--version", help="étiquette de la version GitHub des fichiers bruts (M2.8)")
    ld.add_argument("--tous-les-projets-ue", action="store_true",
                    help="charger aussi les projets européens sans participant en France (D-24)")
    ld.set_defaults(func=cmd_load)
    cv = sub.add_parser("controle-volumes", help="(M4.3, D-38) contrôle des volumes avant chargement")
    cv.add_argument("--source", nargs="+", required=True, help="sources à contrôler (S09 S10 ...)")
    cv.add_argument("--sortie", default="data/staging")
    cv.add_argument("--tous-les-projets-ue", action="store_true")
    cv.add_argument("--resume", help="fichier Markdown où ajouter le tableau (résumé de l'exécution GitHub)")
    cv.set_defaults(func=cmd_controle_volumes)
    ar = sub.add_parser("archive", help="(M2.8) archives compressées des fichiers bruts, sans colonnes nominatives")
    ar.add_argument("--brut", default="data/raw")
    ar.add_argument("--sortie", required=True)
    ar.set_defaults(func=cmd_archive)
    dd = sub.add_parser("dedup", help="(M2.5) doublons probables proposés en file de revue, sans fusion")
    dd.set_defaults(func=cmd_dedup)
    rp_ = sub.add_parser("rapport", help="(M2.7) rapports")
    rpsub = rp_.add_subparsers(dest="rapport_cmd", required=True)
    rc = rpsub.add_parser("couverture", help="rapport de couverture du lot 1 (Markdown)")
    rc.add_argument("--sortie", help="fichier Markdown à écrire (sinon : sortie standard seulement)")
    rc.set_defaults(func=cmd_rapport_couverture)
    rq_ = sub.add_parser("requetes", help="(M3.7) requêtes thématiques versionnées (config/requetes)")
    rqsub = rq_.add_subparsers(dest="requetes_cmd", required=True)
    rqa = rqsub.add_parser("appliquer", help="écrire en base les projets de chaque requête (project_thematic_match)")
    rqa.add_argument("--code", nargs="+", help="codes des requêtes (défaut : toutes)")
    rqa.set_defaults(func=cmd_requetes_appliquer)
    th = sub.add_parser("themes", help="(D-32) thèmes des projets")
    thsub = th.add_subparsers(dest="themes_cmd", required=True)
    tho = thsub.add_parser("openalex", help="classer les projets dans la taxonomie OpenAlex (calibration ou écriture)")
    tho.add_argument("--seuil", type=float, help="similarité minimale (sinon config/themes.yaml)")
    tho.add_argument("--ecrire", action="store_true", help="écrire la taxonomie et les thèmes retenus en base")
    tho.set_defaults(func=cmd_themes_openalex)
    tht = thsub.add_parser("traduire", help="(D-34) traduire en français les libellés des thèmes (ILaaS)")
    tht.add_argument("--modele", help="modèle ILaaS (sinon config/themes.yaml, traduction.modele)")
    tht.add_argument("--tout", action="store_true", help="retraduire aussi les thèmes déjà traduits")
    tht.add_argument("--limite", type=int, help="nombre de thèmes au plus (essai)")
    tht.add_argument("--ecrire", action="store_true", help="écrire les traductions dans topic.label_fr")
    tht.set_defaults(func=cmd_themes_traduire)
    lm = sub.add_parser("llm", help="(D-34) modèles de langage servis par ILaaS")
    lmsub = lm.add_subparsers(dest="llm_cmd", required=True)
    lmm = lmsub.add_parser("modeles", help="lister les modèles ouverts par la clé ILAAS_API_KEY")
    lmm.set_defaults(func=cmd_llm_modeles)
    rb = sub.add_parser("reconstruire", help="(DoD de M2, D-35) reconstruire la base depuis zéro, sur une base vide")
    rb.add_argument("--perimetre-source", required=True,
                    help="chemin local de data/export/cdp/laboratoires.csv (S56, dépôt privé, contrôlé par empreinte)")
    rb.add_argument("--depuis-version", help="version GitHub des fichiers bruts (brut-lot-1-<exécution>), "
                    "sinon téléchargement chez les producteurs")
    rb.add_argument("--travail", default="data/reconstruction", help="dossier des fichiers bruts et du staging")
    rb.add_argument("--rapport", help="fichier Markdown du rapport de couverture (M2.7)")
    rb.add_argument("--tous-les-projets-ue", action="store_true",
                    help="charger aussi les projets européens sans participant en France (D-24)")
    rb.set_defaults(func=cmd_reconstruire)
    lk = sub.add_parser("link", help="(M2.6) rattacher les participations par identifiant exact, file de revue")
    lk.set_defaults(func=cmd_link)
    for name in ("coverage",):
        q = sub.add_parser(name, help="(M2) non implémenté")
        q.add_argument("--source")
        q.set_defaults(func=cmd_not_ready)
    args = ap.parse_args()
    args.func(args)


if __name__ == "__main__":
    main()
