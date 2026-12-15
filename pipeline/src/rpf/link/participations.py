"""Rattachement des participations aux organisations du référentiel (M2.6) et file de revue.

Règles (docs/perimetres.md, section « Rattachement des participations ») :
1. Identifiant exact publié par une source, dans cet ordre : RNSR, SIREN, PIC, ROR, Paysage. Les identifiants sont lus
   dans raw_identifiers (toutes les sources de la participation). Un identifiant plus sûr l'emporte.
2. Organisme national du périmètre (CNRS, CEA, Inserm, INRAE, Inria, ONERA, IHES) reconnu sans laboratoire : pas de
   rattachement (D-21) ; la participation va en revue, motif organisme_national_sans_laboratoire.
3. Deux organisations différentes au même niveau d'identifiant : pas de rattachement ; revue,
   motif identifiants_contradictoires.
4. Nom seul (D-26, décidée le 15/12/2026) : table d'alias config/referentiels/alias_noms.csv (méthode CRISalid,
   rpf.link.aliases). Alias d'un établissement du site : rattachement automatique, méthode alias_auto, confiance 0,9
   (à valider en V2). Alias d'un organisme national : pas de rattachement, revue D-21 (motif
   organisme_national_centre_du_site pour un centre du site). Les autres noms restent sans rattachement ni revue.
1 bis. RNSR d'une structure fermée (D-31) : rattachement au descendant le plus proche présent dans le référentiel,
   d'après les successions publiées par le RNSR (rpf.link.successions) ; méthode rnsr_successeur, confiance 0,95.
   Ce niveau passe avant le SIREN : un laboratoire fermé désigne mieux la participation que sa tutelle.
5. Un rattachement manuel (resolution_method = 'manuel') n'est jamais modifié. Un rattachement automatique (par
   identifiant ou par alias) qui ne tient plus est retiré.
6. Fusion exacte (D-33) : une participation répétée d'une source à l'autre (même projet, même organisation, sources
   disjointes) pointe vers la participation gardée et sort des comptes (rpf.link.fusion).
La file de revue est idempotente : une proposition déjà faite, quel que soit son statut, ne revient pas ; une
proposition ouverte dont la participation est désormais rattachée, ou a disparu, est close (resolu).
"""
from __future__ import annotations

from pathlib import Path

from rpf.config import CONFIG_DIR
from rpf.link import fusion
from rpf.link.aliases import load_aliases
from rpf.link.successions import descendants
from rpf.link.successions import load as load_successions

# Ordre de docs/perimetres.md (« Chaîne de rattachement ») : RNSR > RNSR d'un prédécesseur (D-31) > SIREN > PIC > ROR
# > Paysage
METHODS = (("rnsr", "rnsr_exact", 1), ("siren", "siren_exact", 3), ("pic", "pic_exact", 4), ("ror", "ror_exact", 5),
           ("paysage_id", "paysage_exact", 6))
SUCCESSION_RANK = 2
SUCCESSION_CONFIDENCE = 0.95

SUCCESSION_CANDIDATES = """
insert into tmp_cand
select distinct on (t.participation_id) t.participation_id, o.org_id, 'rnsr_successeur', %s
from tmp_ids t join tmp_succ s on s.rnsr = t.rnsr join organization o on o.rnsr = s.descendant
where t.rnsr is not null and not exists (select 1 from organization o2 where o2.rnsr = t.rnsr)
order by t.participation_id, s.distance
"""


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
    "organisme_national_centre_du_site": "Centre d'un organisme national sur le site, sans laboratoire identifié : "
                                         "non compté dans le périmètre (D-21, D-26)",
}


def link(conn) -> dict:
    """Rattache les participations et alimente la file de revue ; une transaction ; renvoie les statistiques."""
    national = national_org_ids()
    alias = load_aliases()
    stats: dict = {}
    with conn.transaction():
        conn.execute(_ids_sql())
        conn.execute(_candidates_sql())
        pairs = descendants(load_successions())
        conn.execute("create temp table tmp_succ on commit drop as select * from "
                     "unnest(%s::text[], %s::text[], %s::int[]) as s(rnsr, descendant, distance)",
                     ([p[0] for p in pairs], [p[1] for p in pairs], [p[2] for p in pairs]))
        stats["successions_chargees"] = len(pairs)
        conn.execute(SUCCESSION_CANDIDATES, (SUCCESSION_RANK,))
        conn.execute(BEST_SQL)
        # Rattachements automatiques retenus : une seule organisation, hors organisme national
        conn.execute("create temp table tmp_link on commit drop as select participation_id, org_id, method, "
                     "case when method = 'rnsr_successeur' then %s else 1.0 end::numeric as confidence "
                     "from tmp_best where n_orgs = 1 and not (org_id = any(%s))",
                     (SUCCESSION_CONFIDENCE, national))
        conn.execute("create temp table tmp_alias on commit drop as select * from "
                     "unnest(%s::text[], %s::text[], %s::text[]) as a(alias, org_id, nature)",
                     ([a["alias"] for a in alias], [a["org_id"] for a in alias], [a["nature"] for a in alias]))
        conn.execute(
            "insert into tmp_link select pa.participation_id, a.org_id, 'alias_auto', 0.9 from participation pa "
            "join tmp_alias a on a.alias = split_part(substr(pa.participant_key, 5), '|', 1) "
            "where pa.participant_key like 'nom:%%' and a.nature = 'etablissement_du_site'")
        stats["rattachees"] = conn.execute(
            "update participation pa set org_id = l.org_id, resolution_method = l.method, "
            "resolution_confidence = l.confidence from tmp_link l where pa.participation_id = l.participation_id "
            "and coalesce(pa.resolution_method, '') <> 'manuel' and (pa.org_id is distinct from l.org_id "
            "or pa.resolution_method is distinct from l.method)").rowcount
        stats["rattachements_retires"] = conn.execute(
            "update participation pa set org_id = null, resolution_method = null, resolution_confidence = null "
            "where (pa.resolution_method like '%%_exact' "
            "or pa.resolution_method in ('alias_auto', 'rnsr_successeur')) "
            "and not exists (select 1 from tmp_link l "
            "where l.participation_id = pa.participation_id)").rowcount
        conn.execute("create temp table tmp_review (participation_id bigint, motif text, org_id text, reason text) "
                     "on commit drop")
        conn.execute("insert into tmp_review select participation_id, 'organisme_national_sans_laboratoire', "
                     "org_id, %s from tmp_best where n_orgs = 1 and org_id = any(%s)",
                     (REASONS["organisme_national_sans_laboratoire"], national))
        conn.execute("insert into tmp_review select participation_id, 'identifiants_contradictoires', null, %s "
                     "from tmp_best where n_orgs > 1", (REASONS["identifiants_contradictoires"],))
        conn.execute(
            "insert into tmp_review select pa.participation_id, case when a.nature = 'organisme_national' "
            "then 'organisme_national_sans_laboratoire' else 'organisme_national_centre_du_site' end, a.org_id, "
            "case when a.nature = 'organisme_national' then %s else %s end from participation pa "
            "join tmp_alias a on a.alias = split_part(substr(pa.participant_key, 5), '|', 1) "
            "where pa.participant_key like 'nom:%%' and pa.org_id is null and a.nature <> 'etablissement_du_site'",
            (REASONS["organisme_national_sans_laboratoire"], REASONS["organisme_national_centre_du_site"]))
        stats["revue_ajoutee"] = conn.execute(REVIEW_INSERT).rowcount
        stats["revue_close"] = conn.execute(CLOSE_REVIEWS).rowcount
        rows = conn.execute("select motif, count(*) from tmp_review group by 1").fetchall()
        stats["revue_par_motif"] = dict(rows)
        stats.update(fusion.appliquer(conn))
    rows = conn.execute("select coalesce(resolution_method, 'non_rattachee'), count(*) from participation "
                        "group by 1").fetchall()
    stats["participations_par_methode"] = dict(rows)
    stats["projets_dans_le_perimetre"] = conn.execute(
        "select count(distinct project_id) from mart_project_perimeter").fetchone()[0]
    return stats
