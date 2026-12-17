-- Droits de lecture de l'application (D-35, reconstruction depuis zéro). À exécuter après schema.sql.
-- Regroupe les droits des migrations 0002, 0003, 0007, 0008 et 0009, que schema.sql ne contient pas.
-- Le rôle rpf_lecture_vues est sans connexion ni mot de passe. Le rôle de connexion de l'application
-- (rpf_app_lecture, qui hérite de rpf_lecture_vues) est créé par le porteur, jamais par ce script.
-- Les rôles sont communs à toute l'instance : sur une instance qui les connaît déjà, ce script les réutilise.
-- Pas de point-virgule dans les commentaires : l'outil de migration découpe le script sur ce caractère.

do $$
begin
    if not exists (select 1 from pg_roles where rolname = 'rpf_lecture_vues') then
        create role rpf_lecture_vues nologin;
    end if;
end
$$;

grant usage on schema public to rpf_lecture_vues;

grant select on app_participation_perimetre, app_centre_site, app_projet, app_participation, app_source_projet,
      app_noeud, app_financeur, app_dispositif, app_revue_compte, app_mise_a_jour, app_recherche,
      app_theme_projet, app_requete_projet, app_noeud_laboratoire to rpf_lecture_vues;

revoke all on function app_assistant_compter(text, integer) from public;
grant execute on function app_assistant_compter(text, integer) to rpf_lecture_vues;

do $$
begin
    if exists (select 1 from pg_roles where rolname = 'rpf_app_lecture') then
        grant rpf_lecture_vues to rpf_app_lecture;
    end if;
end
$$;
