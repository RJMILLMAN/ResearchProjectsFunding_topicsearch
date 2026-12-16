-- M3.7 : projets des requêtes thématiques versionnées (config/requetes, D-17), calculés par le pipeline
-- (rpf requetes appliquer, mêmes règles que le rapport de couverture) et lus par l'application. Essai sur une branche
-- Neon temporaire, puis production. Pas de point-virgule dans les commentaires.
--
-- Raison : appliquer les quelque 400 termes à la volée dans l'application prend 38 s en production (expression
-- régulière sur les titres et résumés de tous les projets), au-delà des 15 s permises par requête.
-- Une ligne par requête et par projet retenu, avec la confiance (haute : terme dans le titre ou les mots-clés, faible :
-- expressions du résumé seulement), les blocs reconnus et l'empreinte des termes au moment du calcul.

create table project_thematic_match (
  query_code text not null,
  project_id text not null references project on delete cascade,
  confidence text not null check (confidence in ('haute', 'faible')),
  blocks text[] not null,
  query_fingerprint text not null,
  computed_at timestamptz not null default now(),
  primary key (query_code, project_id)
);

create view app_requete_projet as
select m.query_code, m.project_id, m.confidence as confiance, m.blocks as blocs, m.query_fingerprint as empreinte,
       m.computed_at as calcule_le
from project_thematic_match m
where m.project_id in (select project_id from app_projet);

grant select on app_requete_projet to rpf_lecture_vues;
