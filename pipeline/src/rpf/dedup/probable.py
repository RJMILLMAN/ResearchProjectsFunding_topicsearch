"""Doublons probables (M2.5, docs/dedoublonnage.md section 2, règle 3) : jamais fusionnés, proposés en revue.

Règle appliquée : même financeur, même acronyme, même année d'appel et même titre une fois normalisé (minuscules,
ponctuation retirée), avec des clés natives différentes. Chaque groupe crée une ligne review_queue de type
doublon_probable ; un groupe déjà proposé, quel que soit son statut, ne l'est pas une seconde fois (un « rejeté »
reste rejeté au rechargement).
"""
from __future__ import annotations

RULE = "meme_financeur_acronyme_annee_titre"

CANDIDATES_SQL = """
with n as (
  select project_id, funder_id, call_year,
         lower(regexp_replace(acronym, '[^[:alnum:]]+', '', 'g')) as a,
         lower(regexp_replace(coalesce(title, title_en), '[^[:alnum:]]+', ' ', 'g')) as t
  from project where acronym is not null and coalesce(title, title_en) is not null
)
select funder_id, array_agg(project_id order by project_id) as ids
from n group by funder_id, a, call_year, t having count(*) > 1
"""


def detect(conn) -> dict:
    """Ajoute les nouveaux groupes à review_queue ; renvoie le nombre de groupes trouvés et ajoutés."""
    groups = conn.execute(CANDIDATES_SQL).fetchall()
    added = 0
    with conn.transaction():
        for funder, ids in groups:
            cur = conn.execute(
                "insert into review_queue (kind, ref, reason) "
                "select 'doublon_probable', jsonb_build_object('projets', %s::text[], 'financeur', %s::text, "
                "'regle', %s::text), %s "
                "where not exists (select 1 from review_queue where kind = 'doublon_probable' "
                "and ref->'projets' = to_jsonb(%s::text[]))",
                (ids, funder, RULE, "Même acronyme, même année, même titre, codes différents : à vérifier", ids))
            added += cur.rowcount
    return {"groupes": len(groups), "ajoutes": added}
