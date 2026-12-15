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
5. Montant à défaut (D-33, précision du 15/12/2026) : quand la participation gardée n'a pas de montant (l'ANR ne
   publie pas l'aide par partenaire des projets PIA / France 2030), elle reçoit celui d'une participation fusionnée
   (meilleur rang de source, en pratique scanR), s'il ne dépasse pas l'aide totale du projet. Il est rangé à part
   (participation.complement_amount, complement_source) pour que l'interface dise d'où vient le montant. Un montant
   supérieur à l'aide totale est écarté et compté dans le rapport de couverture.
C'est une égalité d'identifiants (organisation rattachée), pas une fusion floue (docs/dedoublonnage.md).
"""
from __future__ import annotations

from dataclasses import dataclass, field

# Sources de complément : elles ne fixent ni le rôle ni le montant quand le financeur publie la participation
COMPLEMENTS = frozenset({"S01"})


# Rang des sources pour le montant à défaut (même ordre que rpf.load.SOURCE_RANK)
RANG_SOURCE = {"S09": 1, "S10": 1, "S28": 2, "S29": 2, "S30": 2, "S31": 2, "S01": 3}


@dataclass
class Ligne:
    participation_id: int
    project_id: str
    org_id: str
    avec_montant: bool
    source_rank: int | None
    role: str | None
    sources: frozenset[str]
    montant: float | None = None
    aide_totale: float | None = None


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


def complements(lignes: list[Ligne], f: dict[int, int]) -> tuple[dict[int, tuple[float, str]], list[int]]:
    """Montants à défaut des participations gardées sans montant : ({gardée: (montant, source)}, fusionnées écartées).

    Le montant vient de la participation fusionnée de meilleur rang de source ; il est écarté s'il dépasse l'aide
    totale du projet."""
    par_id = {lg.participation_id: lg for lg in lignes}
    candidats: dict[int, list[Ligne]] = {}
    for fid, kid in f.items():
        if par_id[kid].montant is None and par_id[fid].montant is not None:
            candidats.setdefault(kid, []).append(par_id[fid])
    out: dict[int, tuple[float, str]] = {}
    ecartees: list[int] = []
    for kid, lgs in candidats.items():
        def rang(lg: Ligne) -> tuple:
            return (min((RANG_SOURCE.get(s, 9) for s in lg.sources), default=9), lg.participation_id)
        for lg in sorted(lgs, key=rang):
            total = par_id[kid].aide_totale
            if total is not None and lg.montant > total * 1.001:
                ecartees.append(lg.participation_id)
                continue
            source = min(lg.sources, key=lambda s: (RANG_SOURCE.get(s, 9), s))
            out[kid] = (lg.montant, source)
            break
    return out, ecartees


LIGNES_SQL = """
select pa.participation_id, pa.project_id, pa.org_id, pa.funded_amount is not null, pa.source_rank, pa.role,
       coalesce(array(select distinct ps.source_id from participation_source ps
                      where ps.participation_id = pa.participation_id), '{}'),
       pa.funded_amount::float8, p.funded_amount::float8
from participation pa
join project p on p.project_id = pa.project_id
join (select project_id, org_id from participation where org_id is not null
      group by 1, 2 having count(*) > 1) g on g.project_id = pa.project_id and g.org_id = pa.org_id
"""


def appliquer(conn) -> dict:
    """Recalcule participation.merged_into dans la transaction en cours ; renvoie les statistiques."""
    lignes = [Ligne(r[0], r[1], r[2], r[3], r[4], r[5], frozenset(r[6]), r[7], r[8])
              for r in conn.execute(LIGNES_SQL).fetchall()]
    f = fusions(lignes)
    c, ecartees = complements(lignes, f)
    retirees = conn.execute("update participation set merged_into = null where merged_into is not null").rowcount
    conn.execute("update participation set complement_amount = null, complement_source = null "
                 "where complement_amount is not null or complement_source is not null")
    if f:
        conn.execute("update participation pa set merged_into = m.cible from unnest(%s::bigint[], %s::bigint[]) "
                     "as m(id, cible) where pa.participation_id = m.id", (list(f), list(f.values())))
    if c:
        conn.execute("update participation pa set complement_amount = m.montant, complement_source = m.source "
                     "from unnest(%s::bigint[], %s::numeric[], %s::text[]) as m(id, montant, source) "
                     "where pa.participation_id = m.id",
                     (list(c), [v[0] for v in c.values()], [v[1] for v in c.values()]))
    # Statistiques du planificateur à jour : sans elles, le filtre merged_into is null est estimé à une ligne et les
    # requêtes du tableau de bord dépassent le délai du rôle de lecture (incident du 15/12/2026, journal 0050)
    conn.execute("analyze participation")
    return {"fusions": len(f), "fusions_precedentes": retirees, "montants_a_defaut": len(c),
            "montants_ecartes": len(ecartees), "montants_ecartes_ids": ecartees[:20]}
