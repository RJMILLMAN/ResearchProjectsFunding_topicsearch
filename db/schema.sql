-- Schéma PostgreSQL cible (≥ 14).
-- Statut : proposition M0, à valider en M1.1 (voir ../todo-list.md). Documentation : ../docs/modele-donnees.md
--
-- Couches : référentiels (organisations, périmètres, financeurs, dispositifs)
--           faits (projets, participations) + provenance (enregistrements sources)
--           enrichissements (topics) + exploitation (exécutions, file de revue, vues marts)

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

-- Tutelles et hiérarchies (labo -> tutelles, établissement -> composante...)
create table organization_relation (
    child_org_id          text not null references organization,
    parent_org_id         text not null references organization,
    relation              text not null check (relation in ('tutelle', 'composante', 'membre', 'predecesseur')),
    valid_from            date,
    valid_to              date,
    primary key (child_org_id, parent_org_id, relation)
);

create table perimeter_node (
    node_code             text primary key,             -- voir ../config/perimetres.yaml
    scale                 text not null check (scale in ('GE', 'PE', 'ETAB', 'LABO')),
    label                 text not null,
    parent_code           text references perimeter_node
);

create table org_perimeter (
    org_id                text not null references organization,
    node_code             text not null references perimeter_node,
    valid_from            date,
    valid_to              date,
    assigned_by           text not null,                -- référentiel d'origine (CRAFT, RNSR, saisie porteur)
    primary key (org_id, node_code)
);

-- ============================================================
-- 2. Faits : projets et participations (après dédoublonnage)
-- ============================================================

create table project (
    project_id            text primary key,             -- = funder_id || ':' || grant_id_norm (voir docs/dedoublonnage.md)
    funder_id             text not null references funder,
    grant_id_norm         text not null,                -- code natif normalisé : ANR-21-CE30-0035, 101004319...
    instrument_id         text references funding_instrument,
    acronym               text,
    title                 text,
    abstract              text,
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
    first_seen_at         timestamptz not null default now(),
    updated_at            timestamptz not null default now(),
    unique (funder_id, grant_id_norm)
);

create table participation (
    participation_id      bigserial primary key,
    project_id            text not null references project on delete cascade,
    org_id                text references organization,      -- null tant que non résolue
    raw_name              text not null,                     -- nom tel que publié par la source
    raw_identifiers       jsonb,                             -- identifiants bruts (SIRET, PIC, code unité...)
    role                  text,                              -- coordinateur, partenaire, bénéficiaire...
    funded_amount         numeric,                           -- aide reçue par ce partenaire si connue
    resolution_method     text,                              -- rnsr_exact, siret_exact, pic_exact, ror_exact, manuel
    resolution_confidence numeric check (resolution_confidence between 0 and 1),
    unique (project_id, raw_name, role)
);

-- Provenance : chaque enregistrement source conservé et relié au projet dédoublonné
create table source_record (
    source_id             text not null,                -- S01, S09... (config/sources.yaml)
    source_record_id      text not null,                -- identifiant dans la source
    project_id            text references project on delete set null,
    run_id                bigint,
    fetched_at            timestamptz not null,
    payload_hash          text not null,
    payload               jsonb not null,
    primary key (source_id, source_record_id)
);

-- ============================================================
-- 3. Enrichissements
-- ============================================================

create table topic (
    topic_id              text primary key,
    model_version         text not null,
    label                 text not null,
    keywords              text[]
);

create table project_topic (
    project_id            text not null references project on delete cascade,
    topic_id              text not null references topic,
    score                 real,
    primary key (project_id, topic_id)
);

-- ============================================================
-- 4. Exploitation
-- ============================================================

create table ingestion_run (
    run_id                bigserial primary key,
    source_id             text not null,
    started_at            timestamptz not null default now(),
    finished_at           timestamptz,
    status                text not null default 'running' check (status in ('running', 'success', 'failed')),
    n_fetched             int,
    n_new                 int,
    n_updated             int,
    notes                 text
);

create table review_queue (
    review_id             bigserial primary key,
    kind                  text not null check (kind in ('participation_non_resolue', 'doublon_probable', 'perimetre_ambigu')),
    ref                   jsonb not null,
    reason                text,
    status                text not null default 'ouvert' check (status in ('ouvert', 'resolu', 'rejete')),
    created_at            timestamptz not null default now(),
    resolved_at           timestamptz
);

-- ============================================================
-- 5. Vues d'exploitation (marts) pour le tableau de bord
-- ============================================================

-- Projets rattachés à chaque nœud de périmètre (un projet peut appartenir à plusieurs nœuds)
create view mart_project_perimeter as
select distinct pa.project_id, op.node_code, pn.scale
from participation pa
join org_perimeter op on op.org_id = pa.org_id
join perimeter_node pn on pn.node_code = op.node_code;

-- Contrats par financeur et par nœud : projets distincts ET participations (cf. décision D-03)
create view mart_funder_counts as
select pp.node_code, p.funder_id,
       count(distinct p.project_id)        as n_projects,
       count(distinct p.instrument_id)     as n_instruments
from mart_project_perimeter pp
join project p on p.project_id = pp.project_id
group by pp.node_code, p.funder_id;

commit;
