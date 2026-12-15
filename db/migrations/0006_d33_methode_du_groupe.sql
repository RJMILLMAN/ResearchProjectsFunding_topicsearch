-- D-33, effet de bord corrigé le 15/12/2026 (journal 0049). Essai sur une branche Neon temporaire, puis production.
-- Pas de point-virgule dans les commentaires.
--
-- La participation gardée d'une fusion est celle du financeur, parfois rattachée par un simple alias (D-26), alors
-- que la participation fusionnée (scanR) l'était par un identifiant exact. La vue donne désormais la méthode la plus
-- forte du groupe : le projet ne passe pas pour « tenu par un alias seul » (171 projets, et non 546).
-- Rôle, montant et nombre de projets sont inchangés.

create or replace view app_participation_perimetre as
select distinct op.establishment_code, op.node_code, pn.scale_code,
       pa.participation_id, pa.project_id, pa.org_id, pa.role,
       coalesce(pa.funded_amount, pa.complement_amount) as funded_amount,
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
where pa.merged_into is null;
