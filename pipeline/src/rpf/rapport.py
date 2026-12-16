"""Rapport de couverture du lot 1 (M2.7) : chiffres reproductibles, calculés en base, rendus en Markdown.

Contenu (Definition of Done de M2, todo-list.md) :
1. par source : enregistrements bruts, projets portés, projets dont elle est la source retenue, participations portées ;
2. rattachement des participations par méthode, et périmètre de l'établissement (proportions D-21, D-25, D-26, D-27,
   D-31) ; unité de compte (D-03) ;
3. contrôle croisé des laboratoires pilotes : rattachement par identifiant comparé à une référence indépendante, les
   noms publiés par les sources (nom officiel ou sigle du laboratoire, mot entier) ;
4. thème handicap (D-17) : requête versionnée config/requetes/handicap.yaml, projets par bloc, cercle et confiance ;
5. financeurs privés connus sans source ouverte de projets (D-16).
Aucune donnée personnelle : seuls des comptes et des identifiants de projets.
"""
from __future__ import annotations

import re
import unicodedata
from dataclasses import dataclass, field
from functools import cache

from rpf import config
from rpf.themes import ThematicQuery, load_query

ETAB = "UPSACLAY"
PILOTES = ("rnsr:201622200R", "rnsr:200611689J", "rnsr:201521299R", "rnsr:201119643H")  # C2N, LSCE, I2BC, MICALIS
SEUIL_PILOTES = 0.90


def _norm(text: str) -> str:
    text = re.sub(r"[\u2019\u2018\u02bc'`]", " ", text or "")   # apostrophes typographiques : séparateurs
    text = unicodedata.normalize("NFKD", text).encode("ascii", "ignore").decode().lower()
    return re.sub(r"[^a-z0-9]+", " ", text).strip()


def motif_laboratoire(nom: str, sigle: str | None) -> re.Pattern:
    """Nom officiel (sans le numéro d'unité) ou sigle d'au moins 3 caractères, en mots entiers, sans accents."""
    nom = re.sub(r"\b(umr|upr|ur|ea|us|ums|u)\s*\d+\b", " ", _norm(nom)).strip()
    parts = [re.escape(nom)] if len(nom) >= 12 else []
    if sigle and len(_norm(sigle)) >= 3:
        parts.append(re.escape(_norm(sigle)))
    return re.compile(r"(?<![a-z0-9])(" + "|".join(parts) + r")(?![a-z0-9])")


# ---------- requête thématique (D-17) ----------

def _terme(t: str) -> re.Pattern:
    return re.compile(r"(?<!\w)" + re.escape(t.strip('"').lower()) + r"(?!\w)", re.IGNORECASE)


@cache
def _motif(termes: tuple[str, ...]) -> re.Pattern | None:
    """Les termes d'une liste en un seul motif : vrai dès qu'un terme correspond, comme any(_terme(t)...)."""
    if not termes:
        return None
    return re.compile(r"(?<!\w)(?:" + "|".join(re.escape(t.strip('"').lower()) for t in termes) + r")(?!\w)",
                      re.IGNORECASE)


@dataclass
class Correspondance:
    blocs_titre: set[str] = field(default_factory=set)
    blocs_resume: set[str] = field(default_factory=set)

    @property
    def confiance(self) -> str | None:
        if self.blocs_titre:
            return "haute"
        return "faible" if self.blocs_resume else None


def appliquer(query: ThematicQuery, titre: str, mots_cles: str, resume: str) -> Correspondance:
    """Règles de config/requetes/handicap.yaml : termes du titre cherchés dans le titre et les mots-clés, expressions
    du résumé dans le résumé ; mot entier ou expression exacte, insensible à la casse."""
    c = Correspondance()
    haut = f"{titre or ''} \n {mots_cles or ''}"
    for b in query.blocks:
        mt, mr = _motif(b.title_terms), _motif(b.abstract_terms)
        if mt and mt.search(haut):
            c.blocs_titre.add(b.code)
        if resume and mr and mr.search(resume):
            c.blocs_resume.add(b.code)
    return c


# ---------- calculs ----------

def _rows(conn, sql: str, params=()):
    return conn.execute(sql, params).fetchall()


def mesurer(conn) -> dict:
    m: dict = {}
    m["sources"] = _rows(conn, """
        select sr.source_id, count(*) as enregistrements, count(distinct sr.project_id) as projets,
               (select count(*) from project p where p.primary_source = sr.source_id) as source_retenue,
               (select count(distinct ps.participation_id) from participation_source ps
                where ps.source_id = sr.source_id) as participations
        from source_record sr group by 1 order by 1""")
    m["base"] = _rows(conn, "select (select count(*) from project), (select count(*) from participation)")[0]
    m["methodes"] = _rows(conn, """select coalesce(resolution_method, 'non rattachée'), count(*) from participation
                                   group by 1 order by 2 desc""")
    m["fusions"] = _rows(conn, "select count(*) from participation where merged_into is not null")[0][0]
    m["montants_defaut"] = _rows(conn, """
        select (select count(*) from participation where complement_amount is not null),
               (select count(distinct k.participation_id) from participation k
                join participation f on f.merged_into = k.participation_id
                where k.funded_amount is null and k.complement_amount is null and f.funded_amount is not null),
               (select count(*) from (select distinct participation_id from app_participation_perimetre
                                      where establishment_code = %s and aide_a_defaut) x),
               (select sum(funded_amount) from (select distinct participation_id, funded_amount
                                                from app_participation_perimetre
                                                where establishment_code = %s and aide_a_defaut) x)""",
                                 (ETAB, ETAB))[0]
    m["perimetre"] = _rows(conn, """
        with pp as (select distinct participation_id, project_id, resolution_method, funded_amount, node_code,
                           scale_code
                    from app_participation_perimetre where establishment_code = %s)
        select (select count(distinct project_id) from pp), (select count(distinct participation_id) from pp),
               (select count(*) from (select project_id from pp group by 1
                                      having count(distinct participation_id) > 1) x),
               (select count(distinct participation_id) from pp where funded_amount is not null)""", (ETAB,))[0]
    m["perimetre_financeurs"] = _rows(conn, """
        select p.funder_id, count(distinct pp.project_id), count(distinct pp.participation_id)
        from app_participation_perimetre pp join project p using (project_id)
        where pp.establishment_code = %s group by 1 order by 2 desc""", (ETAB,))
    m["perimetre_methodes"] = _rows(conn, """
        select resolution_method, count(distinct participation_id), count(distinct project_id)
        from app_participation_perimetre where establishment_code = %s group by 1 order by 2 desc""", (ETAB,))
    m["tient_seul"] = _rows(conn, """
        select count(*) filter (where alias), count(*) filter (where ua), count(*) filter (where succ)
        from (select project_id, bool_and(resolution_method = 'alias_auto') alias,
                     bool_and(node_code = 'GE-UNIVERSITES-ASSOCIEES') ua,
                     bool_and(resolution_method = 'rnsr_successeur') succ
              from app_participation_perimetre where establishment_code = %s and scale_code = 'GE' group by 1) g""",
                              (ETAB,))[0]
    m["revue"] = _rows(conn, "select motif, n_participations, n_projets from app_revue_compte order by 1")
    m["centres_a_part"] = _rows(conn, """select count(distinct project_id) from app_centre_site
        where project_id not in (select project_id from app_participation_perimetre)""")[0][0]
    m["doublons"] = _rows(conn, "select count(*) from review_queue where kind = 'doublon_probable' "
                                "and status = 'ouvert'")[0][0]
    m["pilotes"] = [_pilote(conn, org_id) for org_id in PILOTES]
    m["handicap"] = _handicap(conn)
    return m


def _pilote(conn, org_id: str) -> dict:
    nom, sigle = _rows(conn, "select name, acronym from organization where org_id = %s", (org_id,))[0]
    motif = motif_laboratoire(nom, sigle)
    par_methode = dict(_rows(conn, """select resolution_method, count(*) from participation where org_id = %s
                                      group by 1""", (org_id,)))
    projets = _rows(conn, "select count(distinct project_id) from participation where org_id = %s", (org_id,))[0][0]
    # Référence indépendante : participations dont le nom publié désigne le laboratoire
    mot = max(_norm(re.sub(r"\b(UMR|UPR|UR|EA|US|UMS|U)\s*\d+\b", " ", nom)).split(), key=len)
    filtres = ([f"%{_norm(sigle)}%"] if sigle else []) + [f"%{mot}%"]
    candidats = _rows(conn, "select participation_id, org_id, raw_name from participation "
                            "where lower(rpf_unaccent(raw_name)) like any(%s)", (filtres,))
    par_nom = [(pid, org) for pid, org, raw in candidats if motif.search(_norm(raw))]
    manquees = [pid for pid, org in par_nom if org != org_id]
    rattachees = sum(par_methode.values())
    return {"org_id": org_id, "nom": nom, "sigle": sigle, "rattachees": rattachees, "par_methode": par_methode,
            "projets": projets, "nom_publie": len(par_nom), "nom_sans_rattachement": len(manquees),
            "taux": rattachees / (rattachees + len(manquees)) if rattachees + len(manquees) else 1.0}


def _handicap(conn) -> dict:
    query = load_query("handicap")
    rows = _rows(conn, """
        select p.project_id, p.funder_id, p.call_year, concat_ws(' ', p.title, p.title_en),
               concat_ws(' ', array_to_string(p.keywords, ' ')), concat_ws(' ', p.abstract, p.abstract_en),
               exists (select 1 from app_participation_perimetre pp where pp.project_id = p.project_id
                       and pp.establishment_code = %s)
        from app_projet p""", (ETAB,))
    out = {"empreinte": query.fingerprint(), "projets": []}
    for pid, funder, year, titre, mots, resume, dans_perimetre in rows:
        c = appliquer(query, titre, mots, resume)
        if c.confiance:
            out["projets"].append({"project_id": pid, "funder_id": funder, "call_year": year,
                                   "confiance": c.confiance, "blocs": sorted(c.blocs_titre | c.blocs_resume),
                                   "perimetre": dans_perimetre})
    out["blocs"] = {b.code: (b.label, b.circle) for b in query.blocks}
    return out


# ---------- rendu ----------

def _n(x) -> str:
    return f"{x:,}".replace(",", " ") if isinstance(x, int) else str(x)


def _pct(a, b) -> str:
    return f"{100 * a / b:.1f}".replace(".", ",") + " %" if b else "0 %"


def rendre(m: dict, date: str) -> str:
    L = ["# Rapport de couverture du lot 1 (M2.7)\n"]
    L.append(f"Calculé le {date} sur la base `production`, par `rpf rapport couverture` "
             "([`pipeline/src/rpf/rapport.py`](../pipeline/src/rpf/rapport.py)). Établissement : UPSACLAY. "
             "Chiffres reproductibles : relancer la commande (action `rapport-couverture` du workflow d'ingestion).\n")
    projets, participations = m["base"]
    L += ["## 1. Sources du lot 1\n", f"Base : {_n(projets)} projets, {_n(participations)} participations.\n",
          "| Source | Enregistrements bruts | Projets portés | Source retenue | Participations portées |",
          "|---|---:|---:|---:|---:|"]
    for src, a, b, c, d in m["sources"]:
        L.append(f"| [{src}](sources.md#{src.lower()}) | {_n(a)} | {_n(b)} | {_n(c)} | {_n(d)} |")
    L.append(f"\nUn projet porté par plusieurs sources n'est compté qu'une fois en base (dédoublonnage par clé native, "
             f"[`dedoublonnage.md`](dedoublonnage.md)) ; {_n(m['doublons'])} groupes de doublons probables restent "
             "en revue, jamais fusionnés.\n")
    L += ["## 2. Rattachement des participations\n", "| Méthode | Participations |", "|---|---:|"]
    L += [f"| `{k}` | {_n(v)} |" for k, v in m["methodes"]]
    if m.get("fusions") is not None:
        L.append(f"\nFusion exacte (D-33) : {_n(m['fusions'])} participations répètent, d'une source à l'autre, une "
                 "participation du même projet et de la même organisation rattachée (scanR et le financeur, ou deux "
                 "fichiers PCRI). Elles restent en base avec leurs sources mais ne sont comptées qu'une fois, avec le "
                 "rôle et le montant de la source du financeur.")
    if m.get("montants_defaut") is not None:
        n, ecartes, n_per, aide_per = m["montants_defaut"]
        meur = round(float(aide_per or 0) / 1e6)  # la base renvoie un Decimal
        L.append(f"\nMontant à défaut (D-33 précisée) : {_n(n)} participations sans montant publié par le financeur "
                 f"(projets PIA / France 2030 de l'ANR) reprennent celui de scanR, dont {_n(n_per)} du périmètre pour "
                 f"{_n(meur)} M€ ; {_n(ecartes)} montants supérieurs à l'aide totale du projet "
                 "sont écartés.")
    np_, npart, nmulti, naide = m["perimetre"]
    a, u, s = m["tient_seul"]
    L.append("\n### Périmètre UPSACLAY\n")
    L.append(f"- **{_n(np_)} projets** distincts, **{_n(npart)} participations** du périmètre (D-03 : projets en "
             f"tête, participations à côté ; {_n(nmulti)} projets, soit {_pct(nmulti, np_)}, comptent plusieurs "
             "participations du périmètre).")
    L.append(f"- Aide reçue publiée pour {_n(naide)} participations du périmètre sur {_n(npart)} "
             f"({_pct(naide, npart)}, D-04).")
    L.append(f"- Projets qui ne tiennent au périmètre que par un alias (D-26, à valider en V2) : {_n(a)} "
             f"({_pct(a, np_)}) ; que par l'UVSQ ou l'Université d'Évry sans laboratoire (D-25) : {_n(u)} "
             f"({_pct(u, np_)}) ; que par la succession d'un laboratoire fermé (D-31) : {_n(s)} ({_pct(s, np_)}).")
    L.append(f"- Centres d'organismes nationaux du site, comptés à part (D-27) : {_n(m['centres_a_part'])} projets "
             "de plus.\n")
    L += ["| Financeur | Projets | Participations |", "|---|---:|---:|"]
    L += [f"| {f} | {_n(p)} | {_n(q)} |" for f, p, q in m["perimetre_financeurs"]]
    L += ["\n| Méthode (périmètre) | Participations | Projets |", "|---|---:|---:|"]
    L += [f"| `{k}` | {_n(p)} | {_n(q)} |" for k, p, q in m["perimetre_methodes"]]
    L += ["\n| En revue (non comptées) | Participations | Projets |", "|---|---:|---:|"]
    L += [f"| `{k}` | {_n(p)} | {_n(q)} |" for k, p, q in m["revue"]]
    L.append("\n## 3. Contrôle croisé des laboratoires pilotes\n")
    L.append("Référence indépendante du rattachement : les participations dont le **nom publié** par la source "
             "désigne le laboratoire (nom officiel sans numéro d'unité, ou sigle, en mots entiers, sans accents). "
             "Taux = participations rattachées au laboratoire / (rattachées + désignées par leur nom sans être "
             f"rattachées). Critère de la *Definition of Done* de M2 : au moins {int(SEUIL_PILOTES * 100)} %.\n")
    L += [("| Laboratoire | Projets | Participations rattachées | dont succession (D-31) | Nom publié | "
           "Nom sans rattachement | Taux | Critère |"), "|---|---:|---:|---:|---:|---:|---:|---|"]
    for p in m["pilotes"]:
        ok = "atteint" if p["taux"] >= SEUIL_PILOTES else "**non atteint**"
        total = p["rattachees"] + p["nom_sans_rattachement"]
        L.append(f"| {p['sigle'] or p['nom']} ({p['org_id'].split(':')[1]}) | {_n(p['projets'])} | "
                 f"{_n(p['rattachees'])} | {_n(p['par_methode'].get('rnsr_successeur', 0))} | "
                 f"{_n(p['nom_publie'])} | {_n(p['nom_sans_rattachement'])} | {_pct(p['rattachees'], total)} | {ok} |")
    L.append("\nLimite : un participant publié sous le nom de sa tutelle (CNRS, université), sans laboratoire, "
             "échappe à cette référence ; ces cas sont comptés à part (D-21).\n")
    h = m["handicap"]
    hp = [x for x in h["projets"] if x["perimetre"]]
    haute = sum(x["confiance"] == "haute" for x in hp)
    recens = sum(1 for x in hp if x["call_year"] and 2022 <= x["call_year"] <= 2026)
    L.append("## 4. Thème handicap (D-17)\n")
    L.append(f"Requête versionnée [`handicap.yaml`](../config/requetes/handicap.yaml), empreinte "
             f"`{h['empreinte'][:12]}…`, appliquée aux titres et mots-clés (termes du titre) et aux résumés "
             "(expressions du résumé), mots entiers, insensible à la casse. Confiance haute : au moins un terme dans "
             "le titre ou les mots-clés ; faible : résumé seulement (environ 59 % de hors sujet dans l'échantillon "
             "validé du recensement des publications).\n")
    L.append(f"- Périmètre UPSACLAY : **{_n(len(hp))} projets** ({_n(haute)} en confiance haute, "
             f"{_n(len(hp) - haute)} en confiance faible) ; {_n(recens)} sur la période 2022-2026 du recensement.")
    L.append(f"- Projets des centres du site, à part (D-27) : {_n(len(h['projets']) - len(hp))}.\n")
    L += ["| Bloc | Cercle | Projets du périmètre | dont confiance haute |", "|---|---|---:|---:|"]
    for code, (label, cercle) in h["blocs"].items():
        n = [x for x in hp if code in x["blocs"]]
        L.append(f"| {code} {label} | {cercle} | {_n(len(n))} | {_n(sum(x['confiance'] == 'haute' for x in n))} |")
    L += ["\n| Financeur | Projets du périmètre |", "|---|---:|"]
    L += [f"| {f} | {_n(sum(x['funder_id'] == f for x in hp))} |" for f in sorted({x["funder_id"] for x in hp})]
    L.append("\nLes exclusions manuelles du recensement des publications (hors sujet validés, statut social seul, "
             "rééducation seule) ne sont pas formalisées : la liste reste à valider avant tout usage nominatif "
             "(M3.7).\n")
    L += ["## 5. Financeurs privés connus sans source ouverte (D-16)\n",
          "| Financeur | Type | Données de projets ouvertes | Repérage possible |", "|---|---|---|---|"]
    for f in config.funders():
        if f.get("type") in ("Association", "Fondation") and f["code"] == f["financeur_canonique"]:
            L.append(f"| {f['financeur']} | {f['type']} | {f.get('donnees_projet_ouvertes') or 'non'} | "
                     f"{f.get('sources') or ''} (lot 3, chiffrage en M5.2) |")
    L.append("")
    return "\n".join(L)
