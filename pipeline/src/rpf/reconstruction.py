"""Reconstruction de la base depuis zéro (DoD de M2, D-35) : une commande, ``rpf reconstruire``.

Étapes, dans l'ordre :

1. **Garde-fou** : la base cible doit être vide (aucune table dans le schéma ``public``). La base de production
   n'est jamais vide : elle ne peut pas être écrasée par erreur. La vider reste une décision à part du porteur.
2. **Schéma et droits** : ``db/schema.sql`` puis ``db/droits.sql`` (rôle ``rpf_lecture_vues`` sans connexion ni mot
   de passe, droits des migrations 0002, 0003, 0007 et 0008). Le rôle de connexion de l'application est créé par
   le porteur.
3. **Référentiels**, avec contrôle en base : financeurs (M1.3), périmètre UPSACLAY depuis S56 (M1.2, fichier privé
   lu hors du dépôt et contrôlé par son empreinte SHA-256), institutions (M1.4), dispositifs et leurs libellés
   (M1.5, D-29).
4. **Sources du lot 1**, dans l'ordre de priorité : relues depuis une version GitHub des fichiers bruts (D-13,
   ``--depuis-version``, reproductible) ou téléchargées chez les producteurs ; staging puis chargement (M2.4).
5. **Traitements** : doublons probables en revue (M2.5), rattachement (M2.6), vues de l'application (D-30),
   projets des requêtes versionnées (M3.7), rapport de couverture (M2.7), bilan chiffré comparable d'une base à l'autre.

Hors de la commande (D-35) : les thèmes OpenAlex (D-32) et leurs libellés français (D-34), enrichissements
relancés ensuite par leurs propres actions.
"""
from __future__ import annotations

import gzip
import hashlib
import json
import os
import shutil
from collections.abc import Callable
from pathlib import Path

from rpf import config
from rpf.config import REPO_ROOT

SCHEMA = REPO_ROOT / "db" / "schema.sql"
DROITS = REPO_ROOT / "db" / "droits.sql"
# Ordre de chargement du lot 1 : sources primaires des financeurs, puis jeux du MESRE, puis scanR (workflow ingest.yml)
LOT_1 = ("S09", "S10", "S28", "S29", "S30", "S31", "S01")
DEPOT = "RJMILLMAN/ResearchProjectsFunding_topicsearch"
API = "https://api.github.com"


class ReconstructionError(RuntimeError):
    """Arrêt de la reconstruction, sans rien écrire de plus."""


# --- 1. garde-fou -------------------------------------------------------------------------------------------

def tables_existantes(conn) -> list[str]:
    rows = conn.execute("select tablename from pg_tables where schemaname = 'public' order by 1").fetchall()
    return [r[0] for r in rows]


def verifier_base_vide(conn) -> None:
    tables = tables_existantes(conn)
    if tables:
        raise ReconstructionError(
            f"Base cible non vide ({len(tables)} tables, dont {', '.join(tables[:5])}) : reconstruction refusée. "
            "La commande ne travaille que sur une base vide (D-35) ; vider une base est une décision à part.")


# --- 2. schéma et droits ------------------------------------------------------------------------------------

def creer_schema(conn) -> None:
    """Exécute schema.sql (qui ouvre et valide sa propre transaction) puis droits.sql. Connexion en autocommit."""
    conn.execute(SCHEMA.read_text(encoding="utf-8"))
    conn.execute(DROITS.read_text(encoding="utf-8"))


# --- 3. référentiels ----------------------------------------------------------------------------------------

def _executer(conn, script: str) -> None:
    with conn.transaction():
        conn.execute(script)


def charger_referentiels(conn, perimetre_source: Path) -> dict:
    """Charge les quatre référentiels, chacun en une transaction, et contrôle le résultat en base."""
    from rpf.link import funders, institutions, instruments, libelles, referentiel

    bilan: dict = {}
    # Financeurs (M1.3)
    sql, _ = funders.build_sql(config.funders())
    _executer(conn, sql)
    attendue = funders.fingerprint(funders.funder_rows(config.funders()))
    n, obtenue = conn.execute(funders.FINGERPRINT_SQL).fetchone()
    _controler("financeurs", attendue, obtenue)
    bilan["financeurs"] = {"lignes": n, "empreinte": obtenue}
    # Périmètre UPSACLAY (M1.2) : S56 contrôlé par son empreinte SHA-256 à la lecture
    rows = referentiel.read_source(perimetre_source)
    sql, stats = referentiel.build_sql(rows, config.perimeters(), referentiel.load_rnsr_complement())
    _executer(conn, sql)
    obtenu = {
        "structures_chargees": conn.execute(
            "select count(*) from organization where org_id like 'rnsr:%'").fetchone()[0],
        "rattachements": conn.execute(
            "select count(*) from org_perimeter where org_id like 'rnsr:%'").fetchone()[0],
        "revues": conn.execute("select count(*) from review_queue where kind = 'perimetre_ambigu'").fetchone()[0],
    }
    for k, v in obtenu.items():
        _controler(f"périmètre ({k})", stats[k], v)
    bilan["perimetre"] = {**obtenu, "source_sha256": referentiel.SOURCE_SHA256}
    # Institutions (M1.4)
    nodes = {n["code"] for e in config.perimeters()["echelles"] for n in e.get("noeuds", [])}
    data = institutions.load()
    stmts, _ = institutions.build_sql(data, nodes)
    _executer(conn, ";\n\n".join(stmts) + ";\n")
    _controler("institutions", institutions.fingerprint(data), conn.execute(institutions.FINGERPRINT_SQL).fetchone()[0])
    bilan["institutions"] = {"empreinte": institutions.fingerprint(data)}
    # Dispositifs (M1.5) et libellés lisibles (D-29)
    lignes = libelles.apply(instruments.load_seed(), libelles.load())
    funder_ids = {r["funder_id"] for r in funders.funder_rows(config.funders())}
    instruments.validate(lignes, funder_ids, instruments.alias_instruments(config.funders()))
    _executer(conn, ";\n\n".join(instruments.build_sql(lignes)) + ";\n")
    n, obtenue = conn.execute(instruments.FINGERPRINT_SQL).fetchone()
    _controler("dispositifs", instruments.fingerprint(lignes), obtenue)
    bilan["dispositifs"] = {"lignes": n, "empreinte": obtenue}
    return bilan


def _controler(quoi: str, attendu, obtenu) -> None:
    if attendu != obtenu:
        raise ReconstructionError(f"Contrôle en échec pour {quoi} : attendu {attendu}, obtenu {obtenu}")


# --- 4. fichiers bruts depuis une version GitHub (D-13) -----------------------------------------------------

def _entetes() -> dict:
    """Jeton GitHub facultatif (GH_TOKEN ou GITHUB_TOKEN), pour les limites de débit ; jamais affiché."""
    h = {"Accept": "application/vnd.github+json", "User-Agent": "rpf-pipeline"}
    token = os.environ.get("GH_TOKEN") or os.environ.get("GITHUB_TOKEN")
    if token:
        h["Authorization"] = f"Bearer {token}"
    return h


def _telecharger(url: str, cible: Path, accept: str = "application/octet-stream") -> None:
    import httpx

    with httpx.stream("GET", url, headers={**_entetes(), "Accept": accept}, timeout=600,
                      follow_redirects=True) as r:
        r.raise_for_status()
        with cible.open("wb") as f:
            for bloc in r.iter_bytes(1 << 20):
                f.write(bloc)


def restaurer_version(tag: str, dest: Path, depot: str = DEPOT,
                      telecharger: Callable[[str, Path], None] | None = None) -> dict:
    """Reconstitue data/raw/<source>/<date>/ depuis les archives d'une version GitHub (manifeste archives.json).

    Un fichier compressé par l'archivage est décompressé ; un fichier copié tel quel (.zip, .parquet, .jsonl.gz)
    est gardé. L'empreinte SHA-256 du fichier d'origine est vérifiée, sauf pour les fichiers dont les colonnes
    nominatives ont été retirées à l'archivage (leur contenu diffère de l'original par construction).
    Renvoie {source_id: dossier brut} et les comptes de contrôle.
    """
    import httpx

    telecharger = telecharger or _telecharger
    r = httpx.get(f"{API}/repos/{depot}/releases/tags/{tag}", headers=_entetes(), timeout=60)
    if r.status_code == 404:
        raise ReconstructionError(f"Version {tag} introuvable dans {depot}")
    r.raise_for_status()
    assets = {a["name"]: a["url"] for a in r.json()["assets"]}
    if "archives.json" not in assets:
        raise ReconstructionError(f"La version {tag} n'a pas de manifeste archives.json")
    tmp = dest / "_archives"
    tmp.mkdir(parents=True, exist_ok=True)
    telecharger(assets["archives.json"], tmp / "archives.json")
    entrees = json.loads((tmp / "archives.json").read_text(encoding="utf-8"))
    dossiers: dict[str, Path] = {}
    controle = {"fichiers": 0, "empreintes_verifiees": 0, "sans_colonnes_nominatives": 0}
    for e in entrees:
        if e["archive"] not in assets:
            raise ReconstructionError(f"Archive {e['archive']} absente de la version {tag}")
        cible = dest / e["fichier"]
        cible.parent.mkdir(parents=True, exist_ok=True)
        brut = tmp / e["archive"]
        telecharger(assets[e["archive"]], brut)
        if e["archive"].endswith(".gz") and not e["fichier"].endswith(".gz"):
            with gzip.open(brut, "rb") as src, cible.open("wb") as out:
                shutil.copyfileobj(src, out)
            brut.unlink()
        else:
            shutil.move(brut, cible)
        controle["fichiers"] += 1
        if e["colonnes_retirees"]:
            controle["sans_colonnes_nominatives"] += 1
        else:
            digest = hashlib.sha256(cible.read_bytes()).hexdigest()
            if digest != e["sha256_origine"]:
                raise ReconstructionError(f"Empreinte inattendue pour {e['fichier']} : {digest}")
            controle["empreintes_verifiees"] += 1
        dossiers[Path(e["fichier"]).parts[0]] = cible.parent
    shutil.rmtree(tmp)
    return {"dossiers": dossiers, "controle": controle}


# --- 5. bilan comparable d'une base à l'autre ---------------------------------------------------------------

BILAN_SQL = {
    "projets_par_financeur_et_source": (
        "select funder_id || ' / ' || coalesce(primary_source, '-'), count(*) from project group by 1 order by 1"),
    "enregistrements_par_source": "select source_id, count(*) from source_record group by 1 order by 1",
    "participations": (
        "select 'total', count(*) from participation union all "
        "select 'rattachees', count(*) from participation where org_id is not null union all "
        "select 'fusionnees (D-33)', count(*) from participation where merged_into is not null"),
    "participations_par_methode": (
        "select coalesce(resolution_method, '-'), count(*) from participation group by 1 order by 1"),
    "revue_par_type": "select kind || ' / ' || status, count(*) from review_queue group by 1 order by 1",
    "projets_par_echelle_upsaclay": (
        "select scale_code, count(distinct project_id) from app_participation_perimetre "
        "where establishment_code = 'UPSACLAY' group by 1 order by 1"),
    "referentiels": (
        "select 'organisations', count(*) from organization union all "
        "select 'noeuds', count(*) from perimeter_node union all "
        "select 'rattachements', count(*) from org_perimeter union all "
        "select 'dispositifs', count(*) from funding_instrument union all "
        "select 'financeurs', count(*) from funder"),
}


def bilan(conn) -> dict:
    """Comptes de contrôle : les mêmes requêtes, lancées sur deux bases, permettent de les comparer."""
    return {k: {str(a): b for a, b in conn.execute(q).fetchall()} for k, q in BILAN_SQL.items()}


# --- enchaînement -------------------------------------------------------------------------------------------

def reconstruire(perimetre_source: Path, travail: Path, depuis_version: str | None = None,
                 tous_les_projets_ue: bool = False, rapport: Path | None = None,
                 journal: Callable[[str], None] = print) -> dict:
    """Reconstruit la base désignée par l'environnement (DATABASE_URL_UNPOOLED, sinon DATABASE_URL)."""
    from datetime import UTC, datetime

    from rpf import db, ingest, load
    from rpf import rapport as rapport_m2
    from rpf.dedup import probable
    from rpf.link import participations

    if not perimetre_source.is_file():
        raise ReconstructionError(f"Fichier du périmètre (S56) introuvable : {perimetre_source}")
    resultat: dict = {}
    with db.connect(autocommit=True) as conn:
        verifier_base_vide(conn)
        journal("1. Base vide : reconstruction autorisée")
        creer_schema(conn)
        journal("2. Schéma et droits créés")
    with db.connect() as conn:
        resultat["referentiels"] = charger_referentiels(conn, perimetre_source)
    journal(f"3. Référentiels chargés et contrôlés : {json.dumps(resultat['referentiels'], ensure_ascii=False)}")

    brut, staging = travail / "raw", travail / "staging"
    dossiers: dict[str, Path] = {}
    if depuis_version:
        restau = restaurer_version(depuis_version, brut)
        dossiers = restau["dossiers"]
        resultat["version"] = {"tag": depuis_version, **restau["controle"]}
        journal(f"4. Fichiers bruts restaurés depuis {depuis_version} : {restau['controle']}")
    else:
        journal("4. Téléchargement chez les producteurs (fichiers bruts non archivés par cette commande)")
    resultat["sources"] = {}
    for source in LOT_1:
        complement = ingest.COMPLEMENT_SOURCE.get(source)
        structures = None
        if source == "S01" and not depuis_version:
            from rpf.connectors import scanr

            structures = scanr.local_establishment_ids() + scanr.perimeter_lab_ids()
        dossier_staging, rep = ingest.preparer(
            source, brut, staging, depuis=dossiers.get(source),
            complement=dossiers.get(complement) if complement else None, structure_ids=structures)
        with db.connect() as conn:
            stats = load.load(conn, source, dossier_staging, Path(rep["brut"]), release_tag=depuis_version,
                              france_only=not tous_les_projets_ue)
        resultat["sources"][source] = stats
        journal(f"   {source} : {json.dumps(stats, ensure_ascii=False, default=str)}")
    with db.connect() as conn:
        resultat["doublons_probables"] = probable.detect(conn)
        journal(f"5. Doublons probables (M2.5) : {resultat['doublons_probables']}")
        resultat["rattachement"] = participations.link(conn)
        journal(f"6. Rattachement (M2.6) : {json.dumps(resultat['rattachement'], ensure_ascii=False, default=str)}")
    with db.connect(autocommit=True) as conn:
        conn.execute("refresh materialized view app_recherche")
        n = conn.execute("select count(*) from app_recherche").fetchone()[0]
        journal(f"7. Vue de recherche (D-30) : {n} lignes")
    with db.connect() as conn:
        from rpf import requetes

        resultat["requetes"] = [requetes.ecrire(conn, code) for code in requetes.codes()]
        journal(f"   Requêtes versionnées (M3.7) : {json.dumps(resultat['requetes'], ensure_ascii=False)}")
    with db.connect() as conn:
        texte = rapport_m2.rendre(rapport_m2.mesurer(conn), datetime.now(UTC).strftime("%d/%m/%Y"))
        resultat["bilan"] = bilan(conn)
    if rapport:
        rapport.parent.mkdir(parents=True, exist_ok=True)
        rapport.write_text(texte, encoding="utf-8")
        journal(f"8. Rapport de couverture (M2.7) écrit : {rapport}")
    return resultat
