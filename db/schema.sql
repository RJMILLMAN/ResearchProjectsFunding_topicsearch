-- Schéma PostgreSQL 18 (Neon, décision D-01). Base : neondb, branche production.
-- Statut : validé par le porteur le 08/12/2026 (M1.1, journal 0003). Documentation : ../docs/modele-donnees.md
-- Toute modification passe par une migration testée sur une branche Neon temporaire avant production.
--
-- Couches : référentiels (organisations, financeurs, dispositifs)
--           périmètres par établissement (D-12 : chaque établissement définit les siens)
--           faits (projets, participations) + provenance (exécutions, enregistrements sources)
--           enrichissements (topics) + exploitation (file de revue, vues marts)
--
-- Données brutes (D-13) : hors de la base. source_record ne garde que l'empreinte et l'adresse
-- du fichier brut (s3://... sur le stockage objet, ou repo:... pour une archive versée dans le dépôt).
--
-- Pas de point-virgule dans les commentaires : l'outil de migration découpe le script sur ce caractère.

begin;

-- ============================================================
-- 1. Référentiels
-- ============================================================

create table funder (
    funder_id             text primary key,            -- code interne court : ANR, EC, INCA, DGOS, IDF...
    name                  text not null,
    funder_type           text,                         -- agence, UE, ministère, collectivité, fondation...
    country               text,
    openalex_id           text,                         -- ex. F4320320883
    crossref_funder_id    text,                         -- ex. 501100001665
    ror                   text,
    openaire_short_name   text
);

create table funding_instrument (                       -- « dispositif » : AAPG-PRC, ERC-StG, LabEx, PHRC-N...
    instrument_id         text primary key,
    funder_id             text not null references funder,
    code                  text not null,
    label                 text not null,
    programme             text,                         -- ex. Horizon Europe Pilier 1, PIA3, France 2030
    parent_id             text references funding_instrument,
    unique (funder_id, code)
);

create table organization (
    org_id                text primary key,             -- clé interne stable : rnsr:..., siren:..., ror:..., pic:...
    kind                  text not null check (kind in ('structure_recherche', 'institution_publique', 'entreprise', 'association_fondation', 'autre')),
    name                  text not null,
    acronym               text,
    rnsr                  text unique,
    siren                 text,
    siret                 text,
    ror                   text,
    pic                   text,
    paysage_id            text,
    hal_struct_id         text,
    country               text default 'FR',
    is_active             boolean default true
);

create index organization_siren_idx   on organization (siren);
create index organization_ror_idx     on organization (ror);
create index organization_pic_idx     on organization (pic);
create index organization_paysage_idx on organization (paysage_id);

-- Tutelles et hiérarchies (labo vers tutelles, établissement vers composante...)
create table organization_relation (
    child_org_id          text not null references organization,
    parent_org_id         text not null references organization,
    relation              text not null check (relation in ('tutelle', 'composante', 'membre', 'predecesseur')),
    valid_from            date,
    valid_to              date,
    primary key (child_org_id, parent_org_id, relation)
);

-- ============================================================
-- 2. Périmètres par établissement (D-12)
-- ============================================================

-- Établissement qui définit un périmètre (Université Paris-Saclay = UPSACLAY, premier chargé).
-- Aucune valeur par défaut : chaque chargement nomme explicitement son établissement.
create table establishment (
    establishment_code    text primary key check (establishment_code ~ '^[A-Z0-9][A-Z0-9_-]{1,31}$'),
    name                  text not null,
    org_id                text references organization,   -- l'entité juridique, si elle est dans le référentiel
    created_at            timestamptz not null default now()
);

-- Échelles propres à chaque établissement (pour UPSACLAY : GE, PE, ETAB, LABO)
create table perimeter_scale (
    establishment_code    text not null references establishment,
    scale_code            text not null,
    label                 text not null,
    sort_order            int not null default 0,
    primary key (establishment_code, scale_code)
);

create table perimeter_node (
    establishment_code    text not null references establishment,
    node_code             text not null,                -- voir ../config/perimetres.yaml
    scale_code            text not null,
    label                 text not null,
    parent_code           text,
    primary key (establishment_code, node_code),
    foreign key (establishment_code, scale_code) references perimeter_scale,
    foreign key (establishment_code, parent_code) references perimeter_node
);

create table org_perimeter (
    establishment_code    text not null,
    org_id                text not null references organization,
    node_code             text not null,
    valid_from            date,
    valid_to              date,
    assigned_by           text not null,                -- référentiel d'origine (CRAFT, RNSR, fichier chargé, saisie)
    primary key (establishment_code, org_id, node_code),
    foreign key (establishment_code, node_code) references perimeter_node
);

create index org_perimeter_node_idx on org_perimeter (establishment_code, node_code);
create index org_perimeter_org_idx  on org_perimeter (org_id);

-- ============================================================
-- 3. Faits : projets et participations (après dédoublonnage)
-- ============================================================

create table project (
    project_id            text primary key,             -- = funder_id || ':' || grant_id_norm (voir docs/dedoublonnage.md)
    funder_id             text not null references funder,
    grant_id_norm         text not null,                -- code natif normalisé : ANR-21-CE30-0035, 101004319...
    instrument_id         text references funding_instrument,
    acronym               text,
    title                 text,
    abstract              text,
    title_en              text,                         -- titre anglais quand la source le publie à part (M2.4)
    abstract_en           text,
    language              text,
    call_year             int,
    start_date            date,
    end_date              date,
    total_cost            numeric,
    funded_amount         numeric,                      -- aide totale accordée au projet
    currency              text default 'EUR',
    grant_doi             text,                         -- ex. 10.67599/anr-21-ce30-0035, 10.3030/101004319
    keywords              text[],
    funder_classification text[],                       -- CES ANR, panel ERC, cluster Horizon...
    instrument_detail     text,                         -- instrument fin : PRC, JCJC (AAPG, D-19), StG (ERC), PF-EF (MSCA)
    primary_source        text,                         -- source dont les valeurs sont retenues (docs/dedoublonnage.md, section 3)
    source_rank           int,                          -- rang de cette source (1 = source primaire du financeur)
    first_seen_at         timestamptz not null default now(),
    updated_at            timestamptz not null default now(),
    unique (funder_id, grant_id_norm)
);

create table participation (
    participation_id      bigserial primary key,
    project_id            text not null references project on delete cascade,
    org_id                text references organization,      -- null tant que non résolue
    raw_name              text not null,                     -- nom tel que publié par la source
    participant_key       text not null,                     -- rnsr:, paysage:, siren:, pic:, ror: ou nom: (calculée par le pipeline, M2.4)
    raw_identifiers       jsonb,                             -- identifiants bruts (SIRET, PIC, code unité...)
    role                  text,                              -- coordinateur, partenaire, bénéficiaire...
    funded_amount         numeric,                           -- aide reçue par ce partenaire si connue
    resolution_method     text,                              -- rnsr_exact, siret_exact, pic_exact, ror_exact, manuel
    resolution_confidence numeric check (resolution_confidence between 0 and 1),
    source_rank           int,                               -- rang de la source retenue pour raw_name et funded_amount
    merged_into           bigint references participation (participation_id) on delete set null,
                                                             -- D-33 : participation gardée quand celle-ci la répète
    complement_amount     numeric,                           -- D-33 : montant à défaut pris à une participation fusionnée
    complement_source     text,                              -- source de ce montant (S01 en pratique)
    unique nulls not distinct (project_id, participant_key, role)
);

create index participation_org_idx on participation (org_id);
create index participation_merged_idx on participation (merged_into) where merged_into is not null;

-- ============================================================
-- 4. Provenance : exécutions et enregistrements sources
-- ============================================================

create table ingestion_run (
    run_id                bigserial primary key,
    source_id             text not null,                -- S01, S09... (config/sources.yaml)
    started_at            timestamptz not null default now(),
    finished_at           timestamptz,
    status                text not null default 'running' check (status in ('running', 'success', 'failed')),
    n_fetched             int,
    n_new                 int,
    n_updated             int,
    notes                 text
);

-- Chaque enregistrement source, relié au projet dédoublonné. Le contenu brut est hors base (D-13).
create table source_record (
    source_id             text not null,                -- S01, S09... (config/sources.yaml)
    source_record_id      text not null,                -- identifiant dans la source
    project_id            text references project on delete set null,
    run_id                bigint references ingestion_run,
    fetched_at            timestamptz not null,
    payload_hash          text not null,                -- empreinte du contenu brut (mode incrémental, M4.2)
    payload_uri           text not null check (payload_uri ~ '^(s3|repo)://'),  -- fichier brut (Parquet) qui contient l'enregistrement
    primary key (source_id, source_record_id)
);

create index source_record_project_idx on source_record (project_id);
create index source_record_run_idx     on source_record (run_id);

-- Quelle source déclare quelle participation (A2 : rapport de couverture, contrôle depuis l'application)
create table participation_source (
    participation_id      bigint not null references participation on delete cascade,
    source_id             text not null,
    source_record_id      text not null,
    primary key (participation_id, source_id, source_record_id),
    foreign key (source_id, source_record_id) references source_record on delete cascade
);

create index participation_source_record_idx on participation_source (source_id, source_record_id);

-- ============================================================
-- 5. Enrichissements
-- ============================================================

-- D-32 : taxonomie des thèmes d'OpenAlex (S63) et thèmes retenus par projet (migration 0007)
create table topic (
    topic_id              text primary key,                  -- identifiant court OpenAlex (T12618)
    model_version         text not null,                     -- version de la taxonomie (openalex-topics-AAAAMMJJ)
    label                 text not null,
    keywords              text[],
    description           text,
    subfield              text,
    field                 text,
    domain                text,
    label_fr              text                               -- traduction française du libellé (D-34, ILaaS)
);

create table project_topic (
    project_id            text not null references project on delete cascade,
    topic_id              text not null references topic,
    score                 real,                              -- similarité cosinus (multilingual-e5-small, S65)
    rang                  smallint,                          -- 1 à 3 par projet
    model_version         text,                              -- modèle, seuil et nombre maximal de thèmes
    primary key (project_id, topic_id)
);

create index project_topic_topic_idx on project_topic (topic_id);

-- ============================================================
-- 6. Exploitation
-- ============================================================

create table review_queue (
    review_id             bigserial primary key,
    kind                  text not null check (kind in ('participation_non_resolue', 'doublon_probable', 'perimetre_ambigu')),
    ref                   jsonb not null,               -- pour perimetre_ambigu : inclure establishment_code
    reason                text,
    status                text not null default 'ouvert' check (status in ('ouvert', 'resolu', 'rejete')),
    created_at            timestamptz not null default now(),
    resolved_at           timestamptz
);

-- ============================================================
-- 7. Vues d'exploitation (marts) pour le tableau de bord
-- ============================================================

-- Projets rattachés à chaque nœud de périmètre, par établissement (un projet peut appartenir à plusieurs nœuds)
create view mart_project_perimeter as
select distinct op.establishment_code, pa.project_id, op.node_code, pn.scale_code
from participation pa
join org_perimeter op on op.org_id = pa.org_id
join perimeter_node pn on pn.establishment_code = op.establishment_code
                      and pn.node_code = op.node_code;

-- Contrats par financeur et par nœud : projets distincts ET participations (cf. décision D-03)
create view mart_funder_counts as
select pp.establishment_code, pp.node_code, p.funder_id,
       count(distinct p.project_id)        as n_projects,
       count(distinct p.instrument_id)     as n_instruments
from mart_project_perimeter pp
join project p on p.project_id = pp.project_id
group by pp.establishment_code, pp.node_code, p.funder_id;

-- Sources de chaque participation (A2), lisible directement depuis l'application
create view mart_participation_sources as
select pa.participation_id, pa.project_id, pa.org_id, pa.raw_name, pa.role,
       count(distinct ps.source_id)                                         as n_sources,
       array_remove(array_agg(distinct ps.source_id order by ps.source_id), null) as source_ids
from participation pa
left join participation_source ps on ps.participation_id = pa.participation_id
group by pa.participation_id;


-- Vues de l'application (M3.1, migration 0002, journal 0035). Le rôle rpf_lecture_vues n'a SELECT que sur elles
-- (rôles créés par la migration, hors de ce script).
create view app_participation_perimetre as
select distinct op.establishment_code, op.node_code, pn.scale_code,
       pa.participation_id, pa.project_id, pa.org_id, pa.role,
       coalesce(pa.funded_amount, pa.complement_amount) as funded_amount,
       -- D-33 : méthode la plus forte du groupe fusionné (migration 0006)
       coalesce((select m.resolution_method from participation m
                 where (m.participation_id = pa.participation_id or m.merged_into = pa.participation_id)
                   and m.resolution_method is not null
                 order by array_position(array['manuel', 'rnsr_exact', 'rnsr_successeur', 'siren_exact', 'pic_exact',
                                               'ror_exact', 'paysage_exact', 'alias_auto'], m.resolution_method) nulls last,
                          m.participation_id
                 limit 1), pa.resolution_method) as resolution_method,
       (pa.funded_amount is null and pa.complement_amount is not null) as aide_a_defaut
from participation pa
join org_perimeter op on op.org_id = pa.org_id
join perimeter_node pn on pn.establishment_code = op.establishment_code
                      and pn.node_code = op.node_code
where pa.merged_into is null;  -- D-33, migrations 0004 à 0006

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
  and pa.merged_into is null;  -- D-33, migration 0004

create view app_source_projet as
select sr.project_id, sr.source_id, sr.source_record_id, sr.fetched_at
from source_record sr
where sr.project_id in (select project_id from app_projet);

create view app_noeud as
select pn.establishment_code, pn.node_code, pn.scale_code, ps.label as scale_label, ps.sort_order,
       pn.label, pn.parent_code
from perimeter_node pn
join perimeter_scale ps on ps.establishment_code = pn.establishment_code and ps.scale_code = pn.scale_code;

-- Nœuds de périmètre et de détail de chaque laboratoire (migration 0010, périmètres par tutelles du 17/12/2026) :
-- un laboratoire peut relever de plusieurs organismes ou établissements, ce que parent_code ne porte pas.
create view app_noeud_laboratoire as
select distinct ol.establishment_code, ol.node_code as labo_code, op.node_code as parent_code
from org_perimeter ol
join perimeter_node nl on nl.establishment_code = ol.establishment_code and nl.node_code = ol.node_code
                      and nl.scale_code = 'LABO'
join org_perimeter op on op.establishment_code = ol.establishment_code and op.org_id = ol.org_id
join perimeter_node np on np.establishment_code = op.establishment_code and np.node_code = op.node_code
                      and np.scale_code <> 'LABO';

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


-- Recherche plein texte (D-30, migration 0003, journal 0038) : vue matérialisée rafraîchie par rpf db refresh.
create extension if not exists unaccent;
create extension if not exists pg_trgm;

create function rpf_unaccent(text) returns text
    language sql immutable parallel safe strict
    as $f$ select public.unaccent('public.unaccent'::regdictionary, $1) $f$;

create text search configuration rpf_fr (copy = pg_catalog.french);
alter text search configuration rpf_fr alter mapping for hword, hword_part, word with public.unaccent, french_stem;
create text search configuration rpf_en (copy = pg_catalog.english);
alter text search configuration rpf_en alter mapping for hword, hword_part, word with public.unaccent, english_stem;

create materialized view app_recherche as
select p.project_id,
       setweight(to_tsvector('rpf_fr', concat_ws(' ', p.acronym, p.title)), 'A')
    || setweight(to_tsvector('rpf_en', coalesce(p.title_en, '')), 'A')
    || setweight(to_tsvector('rpf_fr', concat_ws(' ', array_to_string(p.keywords, ' '),
                                                  array_to_string(p.funder_classification, ' '))), 'B')
    || setweight(to_tsvector('rpf_fr', coalesce(p.abstract, '')), 'C')
    || setweight(to_tsvector('rpf_en', coalesce(p.abstract_en, '')), 'C') as document,
       lower(rpf_unaccent(coalesce(p.acronym, ''))) as acronyme
from app_projet p;

create unique index app_recherche_pk on app_recherche (project_id);
create index app_recherche_document_idx on app_recherche using gin (document);
create index app_recherche_acronyme_idx on app_recherche using gin (acronyme gin_trgm_ops);

-- Droits : grant select on app_recherche to rpf_lecture_vues (migration 0003, le rôle est créé par la migration 0002).

commit;

-- D-32 : thèmes des projets du périmètre (migration 0007 ; droit de lecture pour rpf_lecture_vues dans la migration)
create view app_theme_projet as
select pt.project_id, t.topic_id, t.label, t.subfield, t.field, t.domain, pt.score, pt.rang, pt.model_version, t.label_fr
from project_topic pt
join topic t on t.topic_id = pt.topic_id
where pt.project_id in (select project_id from app_projet);

-- Assistant de l'application (D-34, migration 0008) : questions comptées par jour et par empreinte (condensat de
-- l'adresse IP, du jour et d'un sel, jamais l'adresse), la valeur étoile pour le total du jour. Seul chemin
-- d'écriture du rôle de l'application : app_assistant_compter, en security definer.
create table assistant_quota (
    jour                  date not null,
    empreinte             text not null,
    n                     integer not null default 0,
    primary key (jour, empreinte)
);

create function app_assistant_compter(p_empreinte text, p_limite integer) returns integer
language sql security definer set search_path = public as $$
  with purge as (
    delete from assistant_quota where jour < current_date
  ), compte as (
    insert into assistant_quota as q (jour, empreinte, n) values (current_date, p_empreinte, 1)
    on conflict (jour, empreinte) do update set n = q.n + 1 where q.n < p_limite
    returning n
  )
  select coalesce((select n from compte), p_limite + 1)
$$;

-- M3.7 : projets des requêtes thématiques versionnées (config/requetes, D-17), calculés par rpf requetes appliquer
-- avec les règles du rapport de couverture (migration 0009). Lecture par l'application : vue app_requete_projet.
create table project_thematic_match (
    query_code            text not null,
    project_id            text not null references project on delete cascade,
    confidence            text not null check (confidence in ('haute', 'faible')),
    blocks                text[] not null,
    query_fingerprint     text not null,
    computed_at           timestamptz not null default now(),
    primary key (query_code, project_id)
);

create view app_requete_projet as
select m.query_code, m.project_id, m.confidence as confiance, m.blocks as blocs, m.query_fingerprint as empreinte,
       m.computed_at as calcule_le
from project_thematic_match m
where m.project_id in (select project_id from app_projet);
