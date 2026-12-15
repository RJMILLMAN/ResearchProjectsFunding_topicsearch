-- D-33, précision du 15/12/2026 (journal 0047) : montant à défaut d'une participation gardée. Essai sur une branche
-- Neon temporaire, puis production. Pas de point-virgule dans les commentaires.
--
-- L'ANR ne publie pas l'aide par partenaire des projets PIA / France 2030 (S10). Quand la participation gardée n'a
-- pas de montant, rpf link lui donne celui d'une participation fusionnée (en pratique scanR, S01), s'il ne dépasse
-- pas l'aide totale du projet (pipeline/src/rpf/link/fusion.py). Le montant est rangé à part avec sa source, pour que
-- l'interface dise d'où il vient. Les vues donnent le montant publié, à défaut le montant de complément.

alter table participation add column complement_amount numeric, add column complement_source text;

create or replace view app_participation_perimetre as
select distinct op.establishment_code, op.node_code, pn.scale_code,
       pa.participation_id, pa.project_id, pa.org_id, pa.role,
       coalesce(pa.funded_amount, pa.complement_amount) as funded_amount, pa.resolution_method,
       (pa.funded_amount is null and pa.complement_amount is not null) as aide_a_defaut
from participation pa
join org_perimeter op on op.org_id = pa.org_id
join perimeter_node pn on pn.establishment_code = op.establishment_code
                      and pn.node_code = op.node_code
where pa.merged_into is null;

create or replace view app_participation as
select pa.project_id, pa.participation_id, pa.org_id,
       coalesce(o.name, pa.raw_name) as organisation, pa.raw_name as nom_publie,
       pa.role, coalesce(pa.funded_amount, pa.complement_amount) as funded_amount, pa.resolution_method,
       array(select distinct ps.source_id from participation_source ps
             join participation m on m.participation_id = ps.participation_id
             where m.participation_id = pa.participation_id or m.merged_into = pa.participation_id
             order by 1) as source_ids,
       case when pa.funded_amount is null and pa.complement_amount is not null then pa.complement_source end
         as aide_source_defaut
from participation pa
left join organization o on o.org_id = pa.org_id
where pa.project_id in (select project_id from app_projet)
  and pa.merged_into is null;
