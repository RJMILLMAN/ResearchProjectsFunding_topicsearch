-- Périmètres par tutelles (révision de D-41, 17/12/2026) : un laboratoire peut relever de plusieurs nœuds de détail
-- (deux organismes, deux établissements-composantes), ce que perimeter_node.parent_code ne porte pas. Cette vue donne,
-- pour chaque nœud de laboratoire, les nœuds de périmètre et de détail de la même structure, pour le menu arborescent
-- de l'application. Essai sur une branche Neon temporaire, puis production. Pas de point-virgule dans les commentaires.

create view app_noeud_laboratoire as
select distinct ol.establishment_code, ol.node_code as labo_code, op.node_code as parent_code
from org_perimeter ol
join perimeter_node nl on nl.establishment_code = ol.establishment_code and nl.node_code = ol.node_code
                      and nl.scale_code = 'LABO'
join org_perimeter op on op.establishment_code = ol.establishment_code and op.org_id = ol.org_id
join perimeter_node np on np.establishment_code = op.establishment_code and np.node_code = op.node_code
                      and np.scale_code <> 'LABO';

grant select on app_noeud_laboratoire to rpf_lecture_vues;
