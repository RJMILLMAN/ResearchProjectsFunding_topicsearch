-- D-30 : recherche plein texte native améliorée (journal 0038). Essai sur une branche Neon temporaire, puis production.
-- Pas de point-virgule dans les commentaires, ni dans les corps de fonction (l'outil de migration découpe le script).
--
-- Moteur : recherche plein texte de PostgreSQL (pas d'Elasticsearch, budget nul). Accents ignorés (unaccent),
-- racinisation française et anglaise, poids A (acronyme, titres), B (mots-clés, classements), C (résumés).
-- Tolérance aux fautes sur l'acronyme par trigrammes (pg_trgm).
-- Index limité aux projets de l'application (vue app_projet, environ 5 000 projets) : la base est proche de 1 Go.
-- La vue matérialisée est rafraîchie par rpf db refresh, après rpf link, dans le workflow d'ingestion.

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

grant select on app_recherche to rpf_lecture_vues;
