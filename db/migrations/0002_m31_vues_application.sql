-- M3.1 : vues de l'application et rôle en lecture seule (journal 0035). Essai sur une branche Neon temporaire, puis production.
-- Pas de point-virgule dans les commentaires.
--
-- L'application ne lit que les vues app_* : aucun accès aux tables, ni au contenu de review_queue au-delà des comptes.
-- Les vues tournent avec les droits de leur propriétaire, le rôle de lecture n'a besoin que de SELECT sur elles.
-- Aucune donnée personnelle : les participations sont des organisations (colonnes nominatives jamais chargées, M2.2).
--
-- Rôles : rpf_lecture_vues (groupe, sans connexion) porte les droits. rpf_app_lecture (connexion) en hérite,
-- en lecture seule et avec un délai maximal par requête. Il est créé sans mot de passe : le porteur le fixe lui-même
-- dans l'éditeur SQL de Neon (l'agent ne manipule pas les mots de passe). Les rôles créés par la console Neon
-- héritent de neon_superuser, que le propriétaire de la base ne peut pas retirer : ils ne conviennent pas ici.

create view app_participation_perimetre as
select distinct op.establishment_code, op.node_code, pn.scale_code,
       pa.participation_id, pa.project_id, pa.org_id, pa.role,
       pa.funded_amount, pa.resolution_method
from participation pa
join org_perimeter op on op.org_id = pa.org_id
join perimeter_node pn on pn.establishment_code = op.establishment_code
                      and pn.node_code = op.node_code;

-- Centres d'organismes nationaux du site, sans laboratoire (D-21, D-26). Comptés à part du périmètre (D-27).
-- Le motif vient de la table d'alias de l'Université Paris-Saclay, seul établissement chargé avant M9.
create view app_centre_site as
select distinct 'UPSACLAY'::text as establishment_code,
       rq.ref ->> 'project_id' as project_id,
       rq.ref ->> 'role' as role,
       rq.ref ->> 'org_candidat' as org_id
from review_queue rq
where rq.kind = 'participation_non_resolue'
  and rq.status = 'ouvert'
  and rq.ref ->> 'motif' = 'organisme_national_centre_du_site';

create view app_projet as
select p.project_id, p.funder_id, p.instrument_id, fi.parent_id as instrument_parent_id,
       p.instrument_detail, p.acronym,
       coalesce(p.title, p.title_en) as title, p.title_en,
       coalesce(p.abstract, p.abstract_en) as abstract, p.abstract_en, p.keywords,
       p.call_year, p.start_date, p.end_date,
       p.funded_amount as aide_totale, p.total_cost as cout_total, p.currency,
       p.grant_doi, p.funder_classification, p.primary_source, p.updated_at
from project p
left join funding_instrument fi on fi.instrument_id = p.instrument_id
where exists (select 1 from participation pa join org_perimeter op on op.org_id = pa.org_id
              where pa.project_id = p.project_id)
   or exists (select 1 from app_centre_site cs where cs.project_id = p.project_id);

-- Participations d'un projet, pour la fiche : organisation, rôle, aide si publiée, sources.
create view app_participation as
select pa.project_id, pa.participation_id, pa.org_id,
       coalesce(o.name, pa.raw_name) as organisation, pa.raw_name as nom_publie,
       pa.role, pa.funded_amount, pa.resolution_method, ms.source_ids
from participation pa
left join organization o on o.org_id = pa.org_id
left join mart_participation_sources ms on ms.participation_id = pa.participation_id
where pa.project_id in (select project_id from app_projet);

create view app_source_projet as
select sr.project_id, sr.source_id, sr.source_record_id, sr.fetched_at
from source_record sr
where sr.project_id in (select project_id from app_projet);

create view app_noeud as
select pn.establishment_code, pn.node_code, pn.scale_code, ps.label as scale_label, ps.sort_order,
       pn.label, pn.parent_code
from perimeter_node pn
join perimeter_scale ps on ps.establishment_code = pn.establishment_code and ps.scale_code = pn.scale_code;

create view app_financeur as
select funder_id, name, funder_type from funder;

create view app_dispositif as
select instrument_id, funder_id, code, label, programme, parent_id from funding_instrument;

create view app_revue_compte as
select rq.ref ->> 'motif' as motif, count(*) as n_participations,
       count(distinct rq.ref ->> 'project_id') as n_projets
from review_queue rq
where rq.kind = 'participation_non_resolue' and rq.status = 'ouvert'
group by 1;

create view app_mise_a_jour as
select max(finished_at) as derniere_ingestion from ingestion_run where status = 'success';

create role rpf_lecture_vues nologin;
grant usage on schema public to rpf_lecture_vues;
grant select on app_participation_perimetre, app_centre_site, app_projet, app_participation, app_source_projet,
      app_noeud, app_financeur, app_dispositif, app_revue_compte, app_mise_a_jour to rpf_lecture_vues;

create role rpf_app_lecture login connection limit 20;
grant rpf_lecture_vues to rpf_app_lecture;
alter role rpf_app_lecture set default_transaction_read_only = on;
alter role rpf_app_lecture set statement_timeout = '15s';
alter role rpf_app_lecture set idle_in_transaction_session_timeout = '30s';
