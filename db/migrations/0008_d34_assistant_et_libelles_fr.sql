-- D-34 : assistant de l'application et libellés français des thèmes (journal 0060). Essai sur une branche Neon
-- temporaire, puis production. Pas de point-virgule dans les commentaires.
--
-- assistant_quota compte les questions posées à l'assistant par jour et par empreinte. L'empreinte est un condensat
-- de l'adresse IP et du jour, calculé par l'application avec un sel secret, jamais l'adresse elle-même. La valeur
-- étoile compte le total du jour. Les lignes des jours passés sont effacées à chaque appel.
-- app_assistant_compter est le seul chemin d'écriture du rôle de l'application, qui reste sans droit sur les tables.
-- Elle renvoie le rang de la question du jour, ou la limite plus un si la limite est atteinte.
-- topic.label_fr reçoit la traduction française du libellé OpenAlex (rpf themes traduire), ajoutée à la vue.

create table assistant_quota (
  jour date not null,
  empreinte text not null,
  n integer not null default 0,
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

revoke all on function app_assistant_compter(text, integer) from public;

grant execute on function app_assistant_compter(text, integer) to rpf_lecture_vues;

alter table topic add column label_fr text;

create or replace view app_theme_projet as
select pt.project_id, t.topic_id, t.label, t.subfield, t.field, t.domain, pt.score, pt.rang, pt.model_version, t.label_fr
from project_topic pt
join topic t on t.topic_id = pt.topic_id
where pt.project_id in (select project_id from app_projet);
