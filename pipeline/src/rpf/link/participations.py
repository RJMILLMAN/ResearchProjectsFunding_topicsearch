"""Rattachement des participations aux organisations du référentiel (M2.6) et file de revue.

Règles (docs/perimetres.md, section « Rattachement des participations ») :
1. Identifiant exact publié par une source, dans cet ordre : RNSR, SIREN, PIC, ROR, Paysage. Les identifiants sont lus
   dans raw_identifiers (toutes les sources de la participation). Un identifiant plus sûr l'emporte.
2. Organisme national du périmètre (CNRS, CEA, Inserm, INRAE, Inria, ONERA, IHES) reconnu sans laboratoire : pas de
   rattachement (D-21) ; la participation va en revue, motif organisme_national_sans_laboratoire.
3. Deux organisations différentes au même niveau d'identifiant : pas de rattachement ; revue,
   motif identifiants_contradictoires.
4. Nom seul : jamais de rattachement. Un nom identique, une fois normalisé, au nom officiel d'une institution du
   référentiel est proposé en revue (motif nom_identique_etablissement_du_site, ou D-21 pour un organisme national).
5. Un rattachement manuel (resolution_method = 'manuel') n'est jamais modifié. Un rattachement automatique qui ne
   tient plus est retiré.
La file de revue est idempotente : une proposition déjà faite, quel que soit son statut, ne revient pas ; une
proposition ouverte dont la participation est désormais rattachée, ou a disparu, est close (resolu).
"""
from __future__ import annotations

from pathlib import Path

from rpf.config import CONFIG_DIR
from rpf.load import norm_text

# Ordre de docs/perimetres.md (« Chaîne de rattachement ») : RNSR > SIREN > PIC > ROR > Paysage
METHODS = (("rnsr", "rnsr_exact", 1), ("siren", "siren_exact", 2), ("pic", "pic_exact", 3), ("ror", "ror_exact", 4),
           ("paysage_id", "paysage_exact", 5))


def national_org_ids(path: Path = CONFIG_DIR / "referentiels" / "upsaclay_institutions.yaml") -> list[str]:
    import yaml

    data = yaml.safe_load(path.read_text(encoding="utf-8"))
    rows = data["institutions"] if isinstance(data, dict) else data
    return sorted(r["org_id"] for r in rows if "organisme national" in (r.get("role") or ""))


def _ids_sql() -> str:
    cols = ", ".join(
        f"nullif({'upper' if f == 'rnsr' else ''}(trim(kv.value->>'{f}')), '') as {f}" for f, _, _ in METHODS)
    return ("create temp table tmp_ids on commit drop as select pa.participation_id, " + cols +
            " from participation pa cross join lateral jsonb_each(coalesce(pa.raw_identifiers, '{}'::jsonb)) kv")


def _candidates_sql() -> str:
    parts = [f"select t.participation_id, o.org_id, '{m}' as method, {r} as rank from tmp_ids t "
             f"join organization o on o.{f} = t.{f} where t.{f} is not null" for f, m, r in METHODS]
    return ("create temp table tmp_cand on commit drop as select distinct * from (" + " union all ".join(parts) +
            ") c")


BEST_SQL = """
create temp table tmp_best on commit drop as
with b as (select participation_id, min(rank) as rank from tmp_cand group by 1)
select c.participation_id, min(c.method) as method, count(distinct c.org_id) as n_orgs,
       min(c.org_id) as org_id
from tmp_cand c join b using (participation_id, rank) group by 1
"""

REVIEW_INSERT = """
insert into review_queue (kind, ref, reason)
select 'participation_non_resolue',
       jsonb_build_object('project_id', pa.project_id, 'participant_key', pa.participant_key, 'role', pa.role,
                          'raw_name', pa.raw_name, 'motif', r.motif, 'org_candidat', r.org_id),
       r.reason
from tmp_review r join participation pa using (participation_id)
where not exists (
  select 1 from review_queue q where q.kind = 'participation_non_resolue'
    and q.ref->>'project_id' = pa.project_id and q.ref->>'participant_key' = pa.participant_key
    and coalesce(q.ref->>'role', '') = coalesce(pa.role, '') and q.ref->>'motif' = r.motif)
"""

CLOSE_REVIEWS = """
update review_queue q set status = 'resolu', resolved_at = now()
where q.kind = 'participation_non_resolue' and q.status = 'ouvert' and not exists (
  select 1 from participation pa where pa.project_id = q.ref->>'project_id'
    and pa.participant_key = q.ref->>'participant_key' and coalesce(pa.role, '') = coalesce(q.ref->>'role', '')
    and pa.org_id is null)
"""

REASONS = {
    "organisme_national_sans_laboratoire": "Organisme national sans laboratoire identifié : non compté dans le "
                                           "périmètre (D-21)",
    "identifiants_contradictoires": "Identifiants de même niveau désignant des organisations différentes",
    "nom_identique_etablissement_du_site": "Nom identique à celui d'un établissement du site, sans identifiant : "
                                           "à confirmer",
}


def link(conn) -> dict:
    """Rattache les participations et alimente la file de revue ; une transaction ; renvoie les statistiques."""
    national = national_org_ids()
    names = conn.execute("select org_id, name from organization where kind <> 'structure_recherche'").fetchall()
    grouped: dict[str, list[str]] = {}
    for org_id, name in names:
        grouped.setdefault(norm_text(name), []).append(org_id)
    # Nom partagé par plusieurs organisations (Université Paris-Saclay : EPE et ComUE) : candidats joints par « | »
    by_name = {n: " | ".join(sorted(ids)) for n, ids in grouped.items()}
    stats: dict = {}
    with conn.transaction():
        conn.execute(_ids_sql())
        conn.execute(_candidates_sql())
        conn.execute(BEST_SQL)
        # Rattachements automatiques retenus : une seule organisation, hors organisme national
        conn.execute("create temp table tmp_link on commit drop as select participation_id, org_id, method "
                     "from tmp_best where n_orgs = 1 and not (org_id = any(%s))", (national,))
        stats["rattachees"] = conn.execute(
            "update participation pa set org_id = l.org_id, resolution_method = l.method, "
            "resolution_confidence = 1 from tmp_link l where pa.participation_id = l.participation_id "
            "and coalesce(pa.resolution_method, '') <> 'manuel' and (pa.org_id is distinct from l.org_id "
            "or pa.resolution_method is distinct from l.method)").rowcount
        stats["rattachements_retires"] = conn.execute(
            "update participation pa set org_id = null, resolution_method = null, resolution_confidence = null "
            "where pa.resolution_method like '%%_exact' and not exists (select 1 from tmp_link l "
            "where l.participation_id = pa.participation_id)").rowcount
        conn.execute("create temp table tmp_review (participation_id bigint, motif text, org_id text, reason text) "
                     "on commit drop")
        conn.execute("insert into tmp_review select participation_id, 'organisme_national_sans_laboratoire', "
                     "org_id, %s from tmp_best where n_orgs = 1 and org_id = any(%s)",
                     (REASONS["organisme_national_sans_laboratoire"], national))
        conn.execute("insert into tmp_review select participation_id, 'identifiants_contradictoires', null, %s "
                     "from tmp_best where n_orgs > 1", (REASONS["identifiants_contradictoires"],))
        keys = list(by_name)
        conn.execute(
            "insert into tmp_review select pa.participation_id, "
            "case when m.org_id = any(%s) then 'organisme_national_sans_laboratoire' "
            "else 'nom_identique_etablissement_du_site' end, m.org_id, "
            "case when m.org_id = any(%s) then %s else %s end "  # un candidat multiple n'est jamais national
            "from participation pa join unnest(%s::text[], %s::text[]) as m(n, org_id) "
            "on split_part(substr(pa.participant_key, 5), '|', 1) = m.n "
            "where pa.participant_key like 'nom:%%' and pa.org_id is null",
            (national, national, REASONS["organisme_national_sans_laboratoire"],
             REASONS["nom_identique_etablissement_du_site"], keys, [by_name[k] for k in keys]))
        stats["revue_ajoutee"] = conn.execute(REVIEW_INSERT).rowcount
        stats["revue_close"] = conn.execute(CLOSE_REVIEWS).rowcount
        rows = conn.execute("select motif, count(*) from tmp_review group by 1").fetchall()
        stats["revue_par_motif"] = dict(rows)
    rows = conn.execute("select coalesce(resolution_method, 'non_rattachee'), count(*) from participation "
                        "group by 1").fetchall()
    stats["participations_par_methode"] = dict(rows)
    stats["projets_dans_le_perimetre"] = conn.execute(
        "select count(distinct project_id) from mart_project_perimeter").fetchone()[0]
    return stats
