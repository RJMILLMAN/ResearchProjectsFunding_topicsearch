"""Chargement du staging en base (M2.4) : projets, enregistrements sources, participations et leur provenance.

Règles : ../../../docs/dedoublonnage.md et ../../../docs/modele-donnees.md (section « Chargement »).

- Clé de projet : funder_id:grant_id_norm (rpf.dedup.keys) ; un même projet venu de plusieurs sources n'a qu'une ligne.
- Priorité des valeurs (dedoublonnage.md, section 3) : une source de rang inférieur (plus proche du financeur)
  remplace les valeurs non vides ; une source de rang égal ou supérieur ne fait que combler les champs vides. La
  source retenue qui se recharge remplace toutes ses valeurs, vides comprises (une valeur erronée disparaît) ; les
  champs comblés par les autres sources reviennent quand on recharge tout le lot (source lot-1).
- Participation : clé de participant (identifiant le plus sûr, sinon nom et ville normalisés) et rôle ; les
  participations sans organisation résolue restent avec org_id vide (le rattachement est M2.6).
- Provenance : participation_source relie chaque participation aux enregistrements sources qui la portent ; une
  participation qu'aucune source ne porte plus est retirée.
- Tout le chargement d'une source se fait en une transaction, avec une ligne ingestion_run.
- Projets européens (D-24, proposée) : par défaut, seuls ceux qui comptent au moins un participant établi en
  France sont chargés (14 320 sur 60 842 ; base de 337 Mo au lieu de 805 Mo pour une limite de 1 Go) ;
  france_only=False charge tout.
"""
from __future__ import annotations

import gzip
import hashlib
import json
import re
import unicodedata
from collections import Counter
from collections.abc import Iterable
from datetime import UTC, datetime
from pathlib import Path

from rpf.archive import archive_name
from rpf.dedup.keys import GrantIdError, canonical_funder, normalize_grant_id

# Rang des sources : 1 = source primaire du financeur, 2 = jeu retraité par le MESRE, 3 = agrégateur
SOURCE_RANK = {"S09": 1, "S10": 1, "S28": 2, "S29": 2, "S30": 2, "S31": 2, "S01": 3}
PROJECT_FIELDS = ("instrument_id", "acronym", "title", "abstract", "title_en", "abstract_en", "language", "call_year",
                  "start_date", "end_date", "total_cost", "funded_amount", "currency", "grant_doi", "keywords",
                  "funder_classification", "instrument_detail")
_ID_ORDER = (("rnsr", "rnsr"), ("paysage_id", "paysage"), ("siren", "siren"), ("pic", "pic"), ("ror", "ror"))


def norm_text(s: str | None) -> str:
    """Minuscules sans accents ni ponctuation, espaces réduits."""
    s = (s or "").replace("\u2019", "'").replace("\u2018", "'")  # apostrophes typographiques : séparateurs
    s = unicodedata.normalize("NFKD", s).encode("ascii", "ignore").decode().lower()
    return re.sub(r"[^a-z0-9]+", " ", s).strip()


def participant_key(p: dict) -> str:
    """Identifiant le plus sûr publié par la source, sinon nom et ville normalisés."""
    for field, prefix in _ID_ORDER:
        if p.get(field):
            return f"{prefix}:{str(p[field]).strip().upper() if field == 'rnsr' else str(p[field]).strip()}"
    return f"nom:{norm_text(p.get('raw_name'))}|{norm_text(p.get('city'))}"


def read_staging(staging_dir: Path) -> Iterable[dict]:
    with gzip.open(staging_dir / "projects.jsonl.gz", "rt", encoding="utf-8") as f:
        for line in f:
            yield json.loads(line)


def payload_uri(raw_dir: Path, release_tag: str | None) -> str:
    """Adresse du fichier brut principal : version GitHub (D-13, M2.8) si connue, sinon le dossier local."""
    manifest = json.loads((raw_dir / "manifest.json").read_text(encoding="utf-8"))
    files = manifest["files"]
    main = next((files[k] for k in ("projets", "participations", "hits") if k in files), next(iter(files.values())))
    name = archive_name(raw_dir / main["name"]) if (raw_dir / main["name"]).exists() else main["name"]
    if release_tag:
        return f"repo://releases/{release_tag}/{name}"
    return f"repo://local/{raw_dir.parent.name}/{raw_dir.name}/{name}"


def prepare(records: Iterable[dict], source_id: str, france_only: bool = True
            ) -> tuple[list[tuple], list[tuple], list[tuple], Counter]:
    """Lignes à copier : projets, enregistrements sources, participations ; et statistiques."""
    rank = SOURCE_RANK[source_id]
    stats: Counter = Counter()
    projects, srcrecs, parts = [], [], []
    for r in records:
        if france_only and canonical_funder(r["funder_id"]) == "EC" and not any(
                (p.get("country") or "").strip().lower() == "france" for p in r.get("participants") or []):
            stats["projets_ue_sans_participant_en_france"] += 1
            continue
        try:
            funder = canonical_funder(r["funder_id"])
            grant = normalize_grant_id(r["funder_id"], r["grant_id_raw"])
        except GrantIdError:
            stats["identifiant_non_normalisable"] += 1
            continue
        pid = f"{funder}:{grant}"
        payload = json.dumps(r, ensure_ascii=False, sort_keys=True)
        srcrecs.append((r["source_record_id"], pid, hashlib.sha256(payload.encode()).hexdigest()))
        projects.append((pid, funder, grant, r.get("instrument_code"), r.get("acronym"), r.get("title"),
                         r.get("abstract"), r.get("title_en"), r.get("abstract_en"), r.get("language"),
                         r.get("call_year"), r.get("start_date"), r.get("end_date"), r.get("total_cost"),
                         r.get("funded_amount"), r.get("currency") or "EUR", r.get("grant_doi"),
                         r.get("keywords") or None, r.get("funder_classification") or None,
                         r.get("instrument_detail"), source_id, rank))
        stats["projets"] += 1
        seen: dict[tuple, int] = {}
        for p in r.get("participants") or []:
            key = (participant_key(p), p.get("role"))
            ids = {k: p[k] for k in ("rnsr", "siren", "siret", "pic", "ror", "paysage_id", "unit_code",
                                     "source_participant_id", "category", "city", "country", "host_institution",
                                     "managing_institution") if p.get(k)}
            if key in seen:
                stats["participants_reunis"] += 1
                prev = parts[seen[key]]
                amount = (prev[5] or 0) + (p.get("funded_amount") or 0) if p.get("funded_amount") else prev[5]
                parts[seen[key]] = prev[:5] + (amount,) + prev[6:]
                continue
            seen[key] = len(parts)
            parts.append((pid, r["source_record_id"], key[0], key[1], p["raw_name"], p.get("funded_amount"),
                          json.dumps({source_id: ids}, ensure_ascii=False), rank))
            stats["participations"] += 1
    keys = Counter(p[0] for p in projects)
    stats["projets_en_double_dans_la_source"] = sum(n - 1 for n in keys.values() if n > 1)
    return projects, srcrecs, parts, stats


_PROJECT_COLS = ("project_id", "funder_id", "grant_id_norm") + PROJECT_FIELDS + ("primary_source", "source_rank")

# Priorité : même source retenue (remplacement complet), source mieux classée (valeurs non vides), sinon comblement
_SAME = "excluded.primary_source = project.primary_source"
_WINS = f"({_SAME} or excluded.source_rank < project.source_rank)"


def _project_upsert() -> str:
    sets = ",\n  ".join(
        f"{c} = case when {_SAME} then excluded.{c} when excluded.source_rank < project.source_rank "
        f"then coalesce(excluded.{c}, project.{c}) else coalesce(project.{c}, excluded.{c}) end"
        for c in PROJECT_FIELDS)
    return (
        f"insert into project ({', '.join(_PROJECT_COLS)})\n"
        f"select distinct on (project_id) {', '.join(_PROJECT_COLS)} from tmp_project order by project_id\n"
        f"on conflict (project_id) do update set\n  {sets},\n"
        f"  primary_source = case when {_WINS} then excluded.primary_source else project.primary_source end,\n"
        f"  source_rank = least(project.source_rank, excluded.source_rank),\n"
        f"  updated_at = now()\n"
        f"returning (xmax = 0) as inserted")


def load(conn, source_id: str, staging_dir: Path, raw_dir: Path, release_tag: str | None = None,
         france_only: bool = True) -> dict:
    """Charge un dossier de staging dans une transaction ; renvoie les statistiques consignées dans ingestion_run."""
    projects, srcrecs, parts, stats = prepare(read_staging(staging_dir), source_id, france_only)
    uri = payload_uri(raw_dir, release_tag)
    fetched = json.loads((raw_dir / "manifest.json").read_text(encoding="utf-8"))["fetched_at"]
    with conn.transaction():
        run_id = conn.execute("insert into ingestion_run (source_id, n_fetched) values (%s, %s) returning run_id",
                              (source_id, len(projects))).fetchone()[0]
        conn.execute("create temp table tmp_project (like project including defaults) on commit drop")
        conn.execute("alter table tmp_project drop column first_seen_at, drop column updated_at")
        conn.execute("create temp table tmp_srcrec (source_record_id text, project_id text, payload_hash text) "
                     "on commit drop")
        conn.execute("create temp table tmp_part (project_id text, source_record_id text, participant_key text, "
                     "role text, raw_name text, funded_amount numeric, raw_identifiers jsonb, source_rank int) "
                     "on commit drop")
        with conn.cursor().copy(f"copy tmp_project ({', '.join(_PROJECT_COLS)}) from stdin") as cp:
            for row in projects:
                cp.write_row(row)
        with conn.cursor().copy("copy tmp_srcrec from stdin") as cp:
            for row in srcrecs:
                cp.write_row(row)
        with conn.cursor().copy("copy tmp_part from stdin") as cp:
            for row in parts:
                cp.write_row(row)
        inserted = conn.execute(f"with u as ({_project_upsert()}) select count(*) filter (where inserted), "
                                "count(*) filter (where not inserted) from u").fetchone()
        stats["projets_nouveaux"], stats["projets_mis_a_jour"] = inserted
        conn.execute(
            "insert into source_record (source_id, source_record_id, project_id, run_id, fetched_at, payload_hash, "
            "payload_uri) select %s, source_record_id, project_id, %s, %s, payload_hash, %s from tmp_srcrec "
            "on conflict (source_id, source_record_id) do update set project_id = excluded.project_id, "
            "run_id = excluded.run_id, fetched_at = excluded.fetched_at, payload_hash = excluded.payload_hash, "
            "payload_uri = excluded.payload_uri", (source_id, run_id, fetched, uri))
        conn.execute(
            "insert into participation (project_id, participant_key, role, raw_name, funded_amount, raw_identifiers, "
            "source_rank) select distinct on (project_id, participant_key, role) project_id, participant_key, role, "
            "raw_name, funded_amount, raw_identifiers, source_rank from tmp_part "
            "order by project_id, participant_key, role, source_record_id "
            "on conflict (project_id, participant_key, role) do update set "
            "raw_name = case when excluded.source_rank <= participation.source_rank then excluded.raw_name "
            "else participation.raw_name end, "
            "funded_amount = case when excluded.source_rank <= participation.source_rank "
            "then coalesce(excluded.funded_amount, participation.funded_amount) "
            "else coalesce(participation.funded_amount, excluded.funded_amount) end, "
            "raw_identifiers = coalesce(participation.raw_identifiers, '{}'::jsonb) || excluded.raw_identifiers, "
            "source_rank = least(participation.source_rank, excluded.source_rank)")
        # Provenance : on remplace celle de cette source pour les enregistrements rechargés
        conn.execute("delete from participation_source ps using tmp_srcrec t where ps.source_id = %s "
                     "and ps.source_record_id = t.source_record_id", (source_id,))
        conn.execute(
            "insert into participation_source (participation_id, source_id, source_record_id) "
            "select distinct pa.participation_id, %s, t.source_record_id from tmp_part t join participation pa "
            "using (project_id, participant_key, role) on conflict do nothing", (source_id,))
        removed = conn.execute(
            "delete from participation pa where not exists (select 1 from participation_source ps "
            "where ps.participation_id = pa.participation_id)").rowcount
        stats["participations_retirees"] = removed
        notes = json.dumps(dict(sorted(stats.items())), ensure_ascii=False)
        conn.execute("update ingestion_run set finished_at = now(), status = 'success', n_new = %s, n_updated = %s, "
                     "notes = %s where run_id = %s",
                     (stats["projets_nouveaux"], stats["projets_mis_a_jour"], notes, run_id))
    stats["run_id"] = run_id
    stats["payload_uri"] = uri
    stats["charge_le"] = datetime.now(UTC).isoformat(timespec="seconds")
    return dict(stats)
