-- D-32 : thèmes des projets dans la taxonomie OpenAlex (journal 0054). Essai sur une branche Neon temporaire, puis
-- production. Pas de point-virgule dans les commentaires.
--
-- topic reçoit la taxonomie OpenAlex (S63) avec sa hiérarchie, project_topic les thèmes retenus par projet (au plus
-- trois au-dessus du seuil calibré), avec leur rang et la version du modèle (S65). Calcul par rpf themes openalex.

alter table topic add column description text, add column subfield text, add column field text, add column domain text;

alter table project_topic add column rang smallint, add column model_version text;

create index project_topic_topic_idx on project_topic (topic_id);

create view app_theme_projet as
select pt.project_id, t.topic_id, t.label, t.subfield, t.field, t.domain, pt.score, pt.rang, pt.model_version
from project_topic pt
join topic t on t.topic_id = pt.topic_id
where pt.project_id in (select project_id from app_projet);

grant select on app_theme_projet to rpf_lecture_vues;
