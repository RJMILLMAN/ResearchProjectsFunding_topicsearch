"""Fusion exacte des participations répétées d'une source à l'autre (D-33, décidée le 15/12/2026).

Une même participation (même projet, même organisation rattachée) peut être chargée une fois par source : scanR (S01)
en plus de l'ANR (S09, S10) ou de la PCRI (S28 à S31), parfois deux fichiers PCRI. Le chargement ne les réunit pas,
car la clé publiée diffère (code RNSR chez scanR, PIC ou nom chez le financeur) ou le rôle diffère. Sans fusion, le
nombre de participations et l'aide reçue par le périmètre sont comptés deux fois.

Règle, appliquée après le rattachement (rpf link) :
1. On regroupe les participations rattachées par (projet, organisation). Rien n'est fusionné sans organisation.
2. Ordre de priorité dans un groupe : source du financeur avant scanR seul (scanR n'apporte que le lien au
   laboratoire), montant publié avant montant absent, meilleur rang de source, coordinateur avant partenaire,
   identifiant croissant.
3. Une participation est fusionnée dans la première participation gardée dont les sources (y compris celles déjà
   absorbées) n'ont aucune source en commun avec les siennes. Deux participations d'une même source restent
   distinctes : ce sont deux partenaires publiés comme tels (deux équipes d'un même laboratoire, par exemple).
4. La participation fusionnée garde ses lignes et ses sources ; elle pointe vers la participation gardée
   (participation.merged_into) et sort des comptes. Le rôle et le montant affichés sont ceux de la participation
   gardée. Le calcul est refait à chaque rattachement (idempotent).
C'est une égalité d'identifiants (organisation rattachée), pas une fusion floue (docs/dedoublonnage.md).
"""
from __future__ import annotations

from dataclasses import dataclass, field

# Sources de complément : elles ne fixent ni le rôle ni le montant quand le financeur publie la participation
COMPLEMENTS = frozenset({"S01"})


@dataclass
class Ligne:
    participation_id: int
    project_id: str
    org_id: str
    avec_montant: bool
    source_rank: int | None
    role: str | None
    sources: frozenset[str]


@dataclass
class _Gardee:
    ligne: Ligne
    sources: set[str] = field(default_factory=set)


def priorite(lg: Ligne) -> tuple:
    complement_seul = bool(lg.sources) and lg.sources <= COMPLEMENTS
    return (complement_seul, not lg.avec_montant, lg.source_rank if lg.source_rank is not None else 99,
            lg.role != "coordinateur", lg.participation_id)


def fusions(lignes: list[Ligne]) -> dict[int, int]:
    """Renvoie {participation fusionnée: participation gardée} pour toutes les lignes données."""
    groupes: dict[tuple[str, str], list[Ligne]] = {}
    for lg in lignes:
        groupes.setdefault((lg.project_id, lg.org_id), []).append(lg)
    out: dict[int, int] = {}
    for groupe in groupes.values():
        if len(groupe) < 2:
            continue
        gardees: list[_Gardee] = []
        for lg in sorted(groupe, key=priorite):
            cible = next((g for g in gardees if lg.sources and not (g.sources & lg.sources)), None)
            if cible is None:
                gardees.append(_Gardee(lg, set(lg.sources)))
            else:
                out[lg.participation_id] = cible.ligne.participation_id
                cible.sources |= lg.sources
    return out


LIGNES_SQL = """
select pa.participation_id, pa.project_id, pa.org_id, pa.funded_amount is not null, pa.source_rank, pa.role,
       coalesce(array(select distinct ps.source_id from participation_source ps
                      where ps.participation_id = pa.participation_id), '{}')
from participation pa
join (select project_id, org_id from participation where org_id is not null
      group by 1, 2 having count(*) > 1) g using (project_id, org_id)
"""


def appliquer(conn) -> dict:
    """Recalcule participation.merged_into dans la transaction en cours ; renvoie les statistiques."""
    lignes = [Ligne(r[0], r[1], r[2], r[3], r[4], r[5], frozenset(r[6])) for r in conn.execute(LIGNES_SQL).fetchall()]
    f = fusions(lignes)
    retirees = conn.execute("update participation set merged_into = null where merged_into is not null").rowcount
    if f:
        conn.execute("update participation pa set merged_into = m.cible from unnest(%s::bigint[], %s::bigint[]) "
                     "as m(id, cible) where pa.participation_id = m.id", (list(f), list(f.values())))
    return {"fusions": len(f), "fusions_precedentes": retirees}
