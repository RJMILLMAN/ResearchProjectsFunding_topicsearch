"""Périmètre iso de l'analyse bibliométrique (M1.6) : référentiel des unités transmis le 16/12/2026.

Le fichier (une ligne par unité OpenAlex, avec identifiant DiReV, RNSR, faculté, établissement-composante, organismes
et ensemble du périmètre) est interne à l'établissement : il n'est pas versé dans ce dépôt public. Il est lu depuis
un chemin local et contrôlé par son empreinte SHA-256, comme S56.

Règles, explicites (jamais « au plus probable ») :
- une unité est rattachée par son RNSR, seul identifiant que portent aussi les participations ;
- la colonne ``ensembles`` donne les nœuds du grand établissement, la colonne ``faculte`` le nœud de faculté (échelle
  PE), la colonne ``etablissements_composantes`` le nœud d'établissement-composante (échelle ETAB) ;
- une unité marquée « hors périmètre » à la validation, ou d'un ensemble « Hors GE », n'est pas chargée ;
- « À déterminer », un RNSR absent, ou deux lignes contradictoires pour un même RNSR : file de revue.
Le traitement des unités propres UVSQ / UEVE et des unités fermées dépend des options passées (décision du porteur).
"""
from __future__ import annotations

import csv
import hashlib
import io
from collections import Counter
from dataclasses import dataclass
from pathlib import Path

from rpf.link.referentiel import RNSR_RE, Assignment

SOURCE_REF = "ISO:2026-12-16"  # org_perimeter.assigned_by : référentiel des unités transmis le 16/12/2026
SOURCE_SHA256 = "0499e87a91c1e7362e1250e094acf2d3715b7f0a0cecd80c871f1e6b67ff76f8"

ENSEMBLE_PE = "PE"
ENSEMBLE_ETAB = "Établissement-composante"
ENSEMBLE_UMR_UA = "UMR ONR × UVSQ/UEVE"
ENSEMBLE_ONR = "Unité propre ONR"
ENSEMBLE_UA = "Unité propre UVSQ/UEVE (exclue)"
ENSEMBLE_A_DETERMINER = "À déterminer"
HORS_PERIMETRE = "hors périmètre"


@dataclass(frozen=True)
class Options:
    unites_propres_ua: str = "exclues"  # « exclues » (iso strict) ou « gardees » (règle actuelle, D-14)
    unites_fermees: bool = True  # charger les unités fermées (actif = 0) du référentiel


def lire(path: Path, expected_sha256: str = SOURCE_SHA256) -> list[dict]:
    """Lit le fichier tel que transmis (Windows-1252 ou UTF-8, séparateur point-virgule), après contrôle d'empreinte."""
    raw = path.read_bytes()
    digest = hashlib.sha256(raw).hexdigest()
    if digest != expected_sha256:
        raise ValueError(f"Empreinte inattendue pour {path} : {digest} (attendue {expected_sha256})")
    try:
        texte = raw.decode("utf-8-sig")
    except UnicodeDecodeError:
        texte = raw.decode("cp1252")
    rows = list(csv.DictReader(io.StringIO(texte.replace("\r\n", "\n")), delimiter=";"))
    # Colonne de validation : nom propre au fichier transmis, ramené à « validation »
    return [{("validation" if k.startswith("validation") else k): v for k, v in r.items()} for r in rows]


def _noeuds_par_libelle(perimeters: dict, echelle: str) -> dict[str, str]:
    for e in perimeters["echelles"]:
        if e["code"] == echelle:
            return {n["libelle"]: n["code"] for n in e.get("noeuds", [])}
    return {}


def _noeuds_ensembles(row: dict, ensembles: set[str], perimeters: dict, opt: Options) -> list[str]:
    """Nœuds du grand établissement, de la faculté (PE) et de l'établissement-composante (ETAB) d'une unité."""
    nodes: list[str] = []
    if ENSEMBLE_PE in ensembles:
        nodes.append("GE-COMPOSANTES-PE")
        fac = _noeuds_par_libelle(perimeters, "PE").get(row["faculte"].strip())
        if fac:
            nodes.append(fac)
    if ENSEMBLE_ETAB in ensembles:
        nodes.append("GE-ETAB-COMPOSANTES")
        etab = _noeuds_par_libelle(perimeters, "ETAB").get(row["etablissements_composantes"].strip())
        if etab:
            nodes.append(etab)
    if ENSEMBLE_UMR_UA in ensembles:
        nodes.append("GE-UMR-UVSQ-UEVE")
    if ENSEMBLE_ONR in ensembles:
        organismes = [o for o in row["organismes"].split("|") if o.strip()]
        nodes.append("GE-UMR-ORGANISMES" if len(organismes) > 1 else "GE-UNITES-PROPRES-ORGANISMES")
    if ENSEMBLE_UA in ensembles and opt.unites_propres_ua == "gardees":
        nodes.append("GE-UNITES-UVSQ-UEVE")
    return nodes


def affecter(row: dict, perimeters: dict, opt: Options) -> Assignment | None:
    """Nœuds d'une ligne du référentiel ; None si l'unité n'est pas chargée (hors périmètre)."""
    rnsr = row["rnsr"].strip()
    sigle = row["sigle"].strip() or row["nom_direv"].strip()[:40]
    nom = row["nom_direv"].strip() or row["nom_openalex"].strip() or sigle
    ensembles = {e.strip() for e in row["ensembles"].split("|")}
    if row["validation"].strip() == HORS_PERIMETRE or any(e.startswith("Hors GE") for e in ensembles):
        return None
    if row["niveau"].strip() == "institution":
        return None  # signatures d'établissement : référentiel des institutions, pas des laboratoires
    if ensembles == {ENSEMBLE_UA} and opt.unites_propres_ua == "exclues":
        return None  # iso strict : ni dans le grand établissement, ni dans la liste des laboratoires
    a = Assignment(rnsr=rnsr, acronym=sigle, name=nom, source=SOURCE_REF)
    a.active = row["actif"].strip() != "0"
    if not a.active and not opt.unites_fermees:
        return None
    if ENSEMBLE_A_DETERMINER in ensembles:
        if RNSR_RE.match(rnsr):
            a.nodes.append(f"LABO-{rnsr}")
        else:
            a.has_org = False
        a.reviews.append("Ensemble « À déterminer » dans le référentiel iso : rattachement au seul nœud LABO")
        return a
    if not RNSR_RE.match(rnsr):
        # Sans RNSR : rattachée par son sigle exact à un laboratoire déjà dans le périmètre (build_sql), sinon revue
        a.has_org = False
        a.nodes.extend(_noeuds_ensembles(row, ensembles, perimeters, opt))
        return a
    a.nodes.append(f"LABO-{rnsr}")
    a.nodes.extend(_noeuds_ensembles(row, ensembles, perimeters, opt))
    return a


def affectations(rows: list[dict], perimeters: dict, opt: Options,
                 successions_rows: list[dict] | None = None) -> tuple[list[Assignment], Counter]:
    """Une affectation par RNSR ; deux lignes contradictoires pour un même RNSR partent en revue.

    Lien de parenté (D-41) : le successeur RNSR (table des successions, D-31) d'une unité chargée, absent du
    référentiel, est rattaché au nœud de laboratoire de son prédécesseur et à ses ensembles : les participations
    publiées sous le nouveau numéro comptent pour la même unité."""
    stats: Counter = Counter()
    par_rnsr: dict[str, list[Assignment]] = {}
    sans_rnsr: list[Assignment] = []
    for r in rows:
        a = affecter(r, perimeters, opt)
        if a is None:
            stats["non_chargees"] += 1
            continue
        if a.has_org:
            par_rnsr.setdefault(a.rnsr, []).append(a)
        else:
            sans_rnsr.append(a)
    out = []
    for rnsr, liste in sorted(par_rnsr.items()):
        actives = [a for a in liste if a.active] or liste
        noeuds = {tuple(sorted(a.nodes)) for a in actives}
        a = actives[0]
        if len(noeuds) > 1:
            stats["rnsr_contradictoires"] += 1
            a.nodes = [f"LABO-{rnsr}"]
            a.reviews.append("Plusieurs lignes du référentiel iso pour ce RNSR, avec des ensembles différents : "
                             f"{' / '.join(x.acronym + ' (' + ','.join(x.nodes[1:]) + ')' for x in liste)}")
        a.active = any(x.active for x in liste)
        out.append(a)
    stats["unites_chargees"] = len(out)
    stats["sans_rnsr"] = len(sans_rnsr)
    if successions_rows:
        from rpf.link import successions

        dans_ref = {r["rnsr"].strip() for r in rows if r["rnsr"].strip()}
        par_rnsr_charge = {a.rnsr: a for a in out}
        vus: set[str] = set()
        for avant, apres, _ in successions.descendants(successions_rows):
            pred = par_rnsr_charge.get(avant)
            if pred is None or apres in dans_ref or apres in vus or not pred.nodes:
                continue
            vus.add(apres)
            s = Assignment(rnsr=apres, acronym=pred.acronym, name=pred.name, source=SOURCE_REF)
            s.nodes = list(pred.nodes)  # nœud LABO du prédécesseur et ses ensembles
            out.append(s)
            stats["successeurs_rattaches"] += 1
    return out + sans_rnsr, stats


def build_sql(affs: list[Assignment], code: str = "UPSACLAY") -> str:
    """Script d'une transaction : remplace les laboratoires du périmètre (nœuds LABO et rattachements des structures
    RNSR) par ceux du référentiel iso. Les institutions (SIREN) et leurs nœuds ne sont pas touchés. Les cas de
    périmètre encore ouverts sont clos, les nouveaux cas ouverts. Le rattachement des participations est à rejouer
    ensuite (rpf link, puis rpf db refresh et rpf requetes appliquer)."""
    import json

    from rpf.link.referentiel import _dollar, _q

    labs = [{"r": a.rnsr, "a": a.acronym, "n": a.name, "p": a.nodes, "i": a.active} for a in affs if a.has_org]
    sigles = [{"a": a.acronym, "p": a.nodes} for a in affs if not a.has_org and a.nodes and a.acronym]
    revues = [{"r": a.rnsr, "a": a.acronym, "m": m} for a in affs for m in a.reviews]
    revues += [{"r": "", "a": a.acronym or a.name, "m": "Unité du référentiel iso sans RNSR ni sigle : non rattachable"}
               for a in affs if not a.has_org and a.nodes and not a.acronym]
    stmts = [
        # Unités sans RNSR : RNSR du laboratoire du périmètre actuel au sigle identique (un seul), lu avant la
        # suppression ; un sigle sans correspondance unique part en revue
        ("create temp table tmp_sigles on commit drop as select x.a, x.p, "
         "(select array_agg(distinct o.rnsr) from organization o join org_perimeter op on op.org_id = o.org_id "
         f"and op.establishment_code = {_q(code)} where o.rnsr is not null and upper(o.acronym) = upper(x.a)) as rs "
         f"from jsonb_to_recordset({_dollar(json.dumps(sigles, ensure_ascii=False, separators=(',', ':')))}) "
         "as x(a text, p text[])"),
        f"delete from org_perimeter where establishment_code = {_q(code)} and org_id like 'rnsr:%'",
        f"delete from perimeter_node where establishment_code = {_q(code)} and scale_code = 'LABO'",
        ("update review_queue set status = 'resolu', resolved_at = now() where kind = 'perimetre_ambigu' "
         f"and status = 'ouvert' and ref ->> 'establishment_code' = {_q(code)}"),
        ("create temp table tmp_labs on commit drop as select * from jsonb_to_recordset("
         f"{_dollar(json.dumps(labs, ensure_ascii=False, separators=(',', ':')))}) "
         "as x(r text, a text, n text, p text[], i boolean)"),
        (f"insert into perimeter_node (establishment_code, node_code, scale_code, label) select {_q(code)}, "
         "node, 'LABO', a from tmp_labs, unnest(p) as node where node like 'LABO-%' on conflict do nothing"),
        ("insert into organization (org_id, kind, name, acronym, rnsr, is_active) select 'rnsr:' || r, "
         "'structure_recherche', n, a, r, i from tmp_labs where 'LABO-' || r = any(p) "
         "on conflict (org_id) do update set is_active = excluded.is_active"),
        # Successeurs rattachés au nœud de leur prédécesseur : structure créée si absente, sans rien écraser
        ("insert into organization (org_id, kind, name, acronym, rnsr, is_active) select 'rnsr:' || r, "
         "'structure_recherche', n, a, r, true from tmp_labs where not ('LABO-' || r = any(p)) "
         "on conflict (org_id) do nothing"),
        (f"insert into org_perimeter (establishment_code, org_id, node_code, assigned_by) select {_q(code)}, "
         f"'rnsr:' || r, node, {_q(SOURCE_REF)} from tmp_labs, unnest(p) as node on conflict do nothing"),
        (f"insert into perimeter_node (establishment_code, node_code, scale_code, label) select {_q(code)}, "
         "'LABO-' || rs[1], 'LABO', a from tmp_sigles where cardinality(rs) = 1 on conflict do nothing"),
        (f"insert into org_perimeter (establishment_code, org_id, node_code, assigned_by) select {_q(code)}, "
         f"'rnsr:' || rs[1], node, {_q(SOURCE_REF + ':sigle')} from tmp_sigles, "
         "unnest(array_prepend('LABO-' || rs[1], p)) as node where cardinality(rs) = 1 on conflict do nothing"),
        ("insert into review_queue (kind, ref, reason) select 'perimetre_ambigu', "
         f"jsonb_build_object('establishment_code', {_q(code)}, 'libelle_court', a, 'source', 'ISO'), "
         "'Unité du référentiel iso sans RNSR, sans laboratoire unique de même sigle dans le périmètre' "
         "from tmp_sigles where coalesce(cardinality(rs), 0) <> 1"),
    ]
    if revues:
        stmts.append(
            "insert into review_queue (kind, ref, reason) select 'perimetre_ambigu', "
            f"jsonb_build_object('establishment_code', {_q(code)}, 'rnsr', r, 'libelle_court', a, 'source', 'ISO'), m "
            f"from jsonb_to_recordset({_dollar(json.dumps(revues, ensure_ascii=False, separators=(',', ':')))}) "
            "as x(r text, a text, m text)")
    return ";\n\n".join(stmts) + ";\n"
