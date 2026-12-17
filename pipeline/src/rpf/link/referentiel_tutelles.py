"""Périmètres par tutelles (révision de D-41, 17/12/2026) : config/perimetres_tutelles.yaml.

Le fichier de classement (une ligne par laboratoire : RNSR, sigle, périmètre, établissements ou organismes de
détail, faculté, origine du classement) est interne à l'établissement : il n'est pas versé dans ce dépôt public. Il
est lu depuis un chemin local et contrôlé par son empreinte SHA-256, comme S56 et S67.

Règles, explicites (jamais « au plus probable ») :
- un laboratoire entre dans un seul périmètre (cascade des tutelles, voir config/perimetres_tutelles.yaml) ;
- il est rattaché à son nœud de laboratoire, au nœud de son périmètre et aux nœuds de détail de ce périmètre seulement
  (faculté pour le périmètre composantes, établissements, organismes ou universités pour les autres) ;
- une ligne sans périmètre (unité fermée hors de tout périmètre) n'est pas chargée ;
- une valeur inconnue (périmètre, établissement, organisme, faculté) arrête la génération.
Le script remplace tout le périmètre de l'établissement (échelles, nœuds, rattachements) en une transaction. Le
rattachement des participations n'en dépend pas : rejouer ensuite rpf db refresh et rpf requetes appliquer.
"""
from __future__ import annotations

import csv
import hashlib
import io
import json
from collections import Counter
from dataclasses import dataclass
from pathlib import Path

from rpf.link.referentiel import RNSR_RE, _dollar, _q

SOURCE_REF = "TUT:2026-12-17"  # org_perimeter.assigned_by : périmètres par tutelles du 17/12/2026
SOURCE_SHA256 = "e12d39c9376c11874b743fddab5e930c49a552e0b6af34e636f31fa7672a2b23"
CHAMPS = ["rnsr", "sigle", "perimetre", "entites", "faculte", "origine"]


@dataclass(frozen=True)
class Laboratoire:
    rnsr: str
    sigle: str
    nodes: tuple[str, ...]


def lire(path: Path, expected_sha256: str = SOURCE_SHA256) -> list[dict]:
    raw = path.read_bytes()
    digest = hashlib.sha256(raw).hexdigest()
    if digest != expected_sha256:
        raise ValueError(f"Empreinte inattendue pour {path} : {digest} (attendue {expected_sha256})")
    rows = list(csv.DictReader(io.StringIO(raw.decode("utf-8"))))
    if not rows or list(rows[0]) != CHAMPS:
        raise ValueError(f"Colonnes attendues : {CHAMPS}")
    return rows


def noeuds_config(conf: dict) -> list[dict]:
    """Nœuds non laboratoires de la configuration, avec leur échelle et leur parent."""
    out = []
    for e in conf["echelles"]:
        for n in e.get("noeuds", []):
            out.append({"code": n["code"], "echelle": e["code"], "libelle": n["libelle"], "parent": n.get("parent")})
    return out


def laboratoires(rows: list[dict], conf: dict) -> tuple[list[Laboratoire], Counter]:
    codes = {n["code"] for n in noeuds_config(conf)}
    for m in ("perimetres", "entites", "facultes"):
        inconnus = set(conf[m].values()) - codes
        if inconnus:
            raise ValueError(f"Nœuds inconnus dans {m} : {sorted(inconnus)}")
    stats: Counter = Counter()
    labs: list[Laboratoire] = []
    vus: set[str] = set()
    for r in rows:
        rnsr = r["rnsr"].strip()
        if not RNSR_RE.match(rnsr):
            raise ValueError(f"RNSR invalide : {rnsr!r}")
        if rnsr in vus:
            raise ValueError(f"RNSR en double : {rnsr}")
        vus.add(rnsr)
        p = r["perimetre"].strip()
        if not p:
            stats["non_charges"] += 1
            continue
        if p not in conf["perimetres"]:
            raise ValueError(f"Périmètre inconnu pour {rnsr} : {p!r}")
        nodes = [f"LABO-{rnsr}", conf["perimetres"][p]]
        entites = [e for e in r["entites"].split("|") if e]
        faculte = r["faculte"].strip()
        if p == "PE":
            if entites:
                raise ValueError(f"{rnsr} : le périmètre composantes se détaille par faculté, pas par {entites}")
            if faculte:
                if faculte not in conf["facultes"]:
                    raise ValueError(f"Faculté inconnue pour {rnsr} : {faculte!r}")
                nodes.append(conf["facultes"][faculte])
        else:
            if faculte:
                raise ValueError(f"{rnsr} : faculté hors du périmètre composantes")
            if not entites:
                raise ValueError(f"{rnsr} : aucun établissement ni organisme de détail pour le périmètre {p}")
            for e in entites:
                if e not in conf["entites"]:
                    raise ValueError(f"Établissement ou organisme inconnu pour {rnsr} : {e!r}")
                node = conf["entites"][e]
                parent = next(n["parent"] for n in noeuds_config(conf) if n["code"] == node)
                if parent != conf["perimetres"][p]:
                    raise ValueError(f"{rnsr} : {e} n'appartient pas au périmètre {p}")
                nodes.append(node)
        labs.append(Laboratoire(rnsr, r["sigle"].strip(), tuple(nodes)))
        stats[p] += 1
    return labs, stats


def build_sql(labs: list[Laboratoire], conf: dict, institutions: dict) -> str:
    """Script d'une transaction : remplace tout le périmètre de l'établissement."""
    code = conf["etablissement"]["code"]
    noeuds = noeuds_config(conf)
    par_code = {i["code"]: i["org_id"] for i in institutions["institutions"]}
    inst = [{"o": par_code[c], "p": n} for c, n in sorted(conf["institutions"].items())]
    connus = {lab.rnsr for lab in labs}
    succ = []
    for nouveau, ancien in sorted(conf["successeurs"].items()):
        if ancien not in connus:
            raise ValueError(f"Successeur {nouveau} : prédécesseur {ancien} hors du périmètre")
        succ.append({"r": nouveau, "p": next(lab.nodes for lab in labs if lab.rnsr == ancien)})
    js = lambda x: _dollar(json.dumps(x, ensure_ascii=False, separators=(",", ":")))  # noqa: E731
    lab_rows = [{"r": lab.rnsr, "a": lab.sigle, "p": list(lab.nodes)} for lab in labs]
    echelles = [{"s": e["code"], "l": e["libelle"], "o": i} for i, e in enumerate(conf["echelles"], start=1)]
    stmts = [
        f"delete from org_perimeter where establishment_code = {_q(code)}",
        f"delete from perimeter_node where establishment_code = {_q(code)}",
        f"delete from perimeter_scale where establishment_code = {_q(code)}",
        ("update review_queue set status = 'resolu', resolved_at = now() where kind = 'perimetre_ambigu' "
         f"and status = 'ouvert' and ref ->> 'establishment_code' = {_q(code)}"),
        (f"insert into perimeter_scale (establishment_code, scale_code, label, sort_order) select {_q(code)}, s, l, o "
         f"from jsonb_to_recordset({js(echelles)}) as x(s text, l text, o int)"),
        # Parents d'abord (clé étrangère sur parent_code)
        ("insert into perimeter_node (establishment_code, node_code, scale_code, label, parent_code) "
         f"select {_q(code)}, code, echelle, libelle, parent from jsonb_to_recordset({js(noeuds)}) "
         "as x(code text, echelle text, libelle text, parent text) order by (parent is not null), code"),
        ("create temp table tmp_labs on commit drop as select * from jsonb_to_recordset("
         f"{js(lab_rows)}) as x(r text, a text, p text[])"),
        (f"insert into perimeter_node (establishment_code, node_code, scale_code, label) select {_q(code)}, "
         "'LABO-' || r, 'LABO', coalesce(nullif(a, ''), r) from tmp_labs"),
        (f"insert into org_perimeter (establishment_code, org_id, node_code, assigned_by) select {_q(code)}, "
         f"'rnsr:' || r, node, {_q(SOURCE_REF)} from tmp_labs, unnest(p) as node"),
        (f"insert into org_perimeter (establishment_code, org_id, node_code, assigned_by) select {_q(code)}, "
         f"o, node, {_q(SOURCE_REF + ':institution')} from jsonb_to_recordset({js(inst)}) as x(o text, p text[]), "
         "unnest(p) as node"),
        # Successeur : seulement s'il existe déjà comme structure (créé par l'ingestion ou par D-41)
        (f"insert into org_perimeter (establishment_code, org_id, node_code, assigned_by) select {_q(code)}, "
         f"'rnsr:' || r, node, {_q(SOURCE_REF + ':successeur')} from jsonb_to_recordset({js(succ)}) "
         "as x(r text, p text[]), unnest(p) as node where exists (select 1 from organization o "
         "where o.org_id = 'rnsr:' || x.r)"),
    ]
    return ";\n\n".join(stmts) + ";\n"


# Empreinte des rattachements, comparable entre la base locale et la production
FINGERPRINT_SQL = (
    "select md5(string_agg(l, E'\\n' order by l collate \"C\")) from ("
    "select concat_ws('|', 'S', scale_code, label, sort_order::text) l from perimeter_scale "
    "where establishment_code = 'UPSACLAY' "
    "union all select concat_ws('|', 'N', node_code, scale_code, label, coalesce(parent_code, '')) from perimeter_node "
    "where establishment_code = 'UPSACLAY' "
    "union all select concat_ws('|', 'R', org_id, node_code, assigned_by) from org_perimeter "
    "where establishment_code = 'UPSACLAY') t"
)
