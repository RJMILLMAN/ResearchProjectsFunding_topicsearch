-- D-33 : fusion exacte des participations répétées d'une source à l'autre (journal 0046). Essai sur une branche Neon
-- temporaire, puis production. Pas de point-virgule dans les commentaires (l'outil de migration découpe le script).
--
-- Une participation chargée deux fois (scanR et le financeur, ou deux fichiers PCRI) pour le même projet et la même
-- organisation rattachée pointe vers la participation gardée. Elle garde ses lignes et ses sources, mais sort des
-- vues de l'application. La règle est calculée par rpf link (pipeline/src/rpf/link/fusion.py).
-- Sans calcul, la colonne est vide et les vues donnent les mêmes chiffres qu'avant.

alter table participation add column merged_into bigint references participation (participation_id) on delete set null;

create index participation_merged_idx on participation (merged_into) where merged_into is not null;

create or replace view app_participation_perimetre as
select distinct op.establishment_code, op.node_code, pn.scale_code,
       pa.participation_id, pa.project_id, pa.org_id, pa.role,
       pa.funded_amount, pa.resolution_method
from participation pa
join org_perimeter op on op.org_id = pa.org_id
join perimeter_node pn on pn.establishment_code = op.establishment_code
                      and pn.node_code = op.node_code
where pa.merged_into is null;

-- Fiche projet : les sources d'une participation gardée réunissent celles des participations fusionnées
create or replace view app_participation as
select pa.project_id, pa.participation_id, pa.org_id,
       coalesce(o.name, pa.raw_name) as organisation, pa.raw_name as nom_publie,
       pa.role, pa.funded_amount, pa.resolution_method,
       array(select distinct ps.source_id from participation_source ps
             join participation m on m.participation_id = ps.participation_id
             where m.participation_id = pa.participation_id or m.merged_into = pa.participation_id
             order by 1) as source_ids
from participation pa
left join organization o on o.org_id = pa.org_id
where pa.project_id in (select project_id from app_projet)
  and pa.merged_into is null;
