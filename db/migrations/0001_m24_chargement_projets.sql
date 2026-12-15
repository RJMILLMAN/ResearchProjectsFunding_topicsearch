-- M2.4 : chargement des projets (journal 0028). Appliquée sur une branche Neon temporaire, vérifiée, puis sur production.
-- Pas de point-virgule dans les commentaires.
--
-- project : titre et résumé anglais (requête handicap sur les deux langues, D-17), instrument fin (D-19),
--           source dont les valeurs sont retenues et son rang (priorité de docs/dedoublonnage.md, section 3).
-- participation : clé de participant calculée par le pipeline (identifiant le plus sûr, sinon nom et ville),
--           rang de la source retenue. La clé remplace le nom brut dans la contrainte d'unicité, qui confondait
--           deux partenaires homonymes d'un même projet (1 181 cas dans ANR_01, journal 0020).

alter table project add column title_en text;
alter table project add column abstract_en text;
alter table project add column instrument_detail text;
alter table project add column primary_source text;
alter table project add column source_rank int;

alter table participation add column participant_key text;
alter table participation add column source_rank int;
update participation set participant_key = 'nom:' || lower(raw_name) where participant_key is null;
alter table participation alter column participant_key set not null;
alter table participation drop constraint participation_project_id_raw_name_role_key;
alter table participation add constraint participation_project_key_role_key unique nulls not distinct (project_id, participant_key, role);
