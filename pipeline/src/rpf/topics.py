"""Thèmes des projets (D-32) : classement de chaque projet dans la taxonomie des thèmes d'OpenAlex (S63).

Méthode de crisalid-taxi (S64), adaptée :
1. Texte de chaque thème comme `build_embedding_text` de crisalid-taxi : nom, description, mots-clés, puis la
   hiérarchie (sous-champ, champ, domaine).
2. Texte de chaque projet : titre (français et anglais), mots-clés, résumé ; au moins 25 caractères (MIN_INPUT_LENGTH
   de crisalid-taxi), sinon le projet n'est pas classé.
3. Plongements du modèle local multilingual-e5-small (S65), normalisés : le produit scalaire est la similarité
   cosinus. Préfixes du modèle : « query: » pour les projets, « passage: » pour les thèmes.
4. Pour chaque projet, au plus MAX_THEMES thèmes dont la similarité atteint le seuil. Le seuil de crisalid-taxi
   (0,53) vaut pour bge-m3 : celui de multilingual-e5-small est calibré sur la distribution des scores et sur un
   échantillon relu par le porteur (config/themes.yaml).
Rien n'est rattaché « au plus probable » au-dessous du seuil : le projet reste sans thème.
"""
from __future__ import annotations

import csv
import io
import random
import statistics
from dataclasses import dataclass, field
from datetime import UTC, datetime

import yaml

from rpf.config import CONFIG_DIR

CONFIG = CONFIG_DIR / "themes.yaml"
API = "https://api.openalex.org/topics"
CHAMPS = "id,display_name,description,keywords,subfield,field,domain"
MIN_LONGUEUR = 25


@dataclass
class Theme:
    topic_id: str  # identifiant court OpenAlex, par exemple T12618
    label: str
    description: str
    keywords: list[str]
    subfield: str
    field: str
    domain: str


@dataclass
class Projet:
    project_id: str
    titre: str | None
    titre_en: str | None
    resume: str | None
    mots_cles: list[str] = field(default_factory=list)


def parametres() -> dict:
    return yaml.safe_load(CONFIG.read_text(encoding="utf-8"))


def theme_depuis_json(t: dict) -> Theme:
    nom = lambda d: (d or {}).get("display_name") or ""  # noqa: E731
    kws = [k["display_name"] if isinstance(k, dict) else str(k) for k in (t.get("keywords") or [])]
    return Theme(
        topic_id=t["id"].rsplit("/", 1)[-1],
        label=t["display_name"],
        description=t.get("description") or "",
        keywords=kws,
        subfield=nom(t.get("subfield")),
        field=nom(t.get("field")),
        domain=nom(t.get("domain")),
    )


def telecharger_taxonomie(contact: str | None = None) -> list[Theme]:
    """Taxonomie complète par pages numérotées de 200 (23 requêtes). La pagination par curseur demande une clé
    d'API au-delà de la première page (erreur 401 constatée le 16/12/2026) ; les pages numérotées suffisent jusqu'à
    10 000 résultats."""
    import httpx

    out, page, total = [], 1, None
    with httpx.Client(timeout=60, follow_redirects=True) as c:
        while total is None or len(out) < total:
            params = {"per-page": 200, "page": page, "select": CHAMPS}
            if contact:
                params["mailto"] = contact
            r = c.get(API, params=params)
            r.raise_for_status()
            data = r.json()
            total = data["meta"]["count"]
            if not data["results"]:
                break
            out += [theme_depuis_json(t) for t in data["results"]]
            page += 1
    return out


def texte_theme(t: Theme) -> str:
    parties = [t.label, t.description]
    if t.keywords:
        parties.append("Keywords: " + ", ".join(t.keywords))
    parties.append(" > ".join(x for x in (t.subfield, t.field, t.domain) if x))
    return ". ".join(p.strip().rstrip(".") for p in parties if p and p.strip())


def texte_projet(p: Projet) -> str | None:
    titres = [p.titre or ""]
    if p.titre_en and p.titre_en != p.titre:
        titres.append(p.titre_en)
    parties = [" / ".join(t for t in titres if t)]
    if p.mots_cles:
        parties.append(", ".join(p.mots_cles))
    if p.resume:
        parties.append(p.resume)
    texte = ". ".join(x.strip() for x in parties if x and x.strip())
    return texte if len(texte) >= MIN_LONGUEUR else None


def choisir(scores: list[tuple[str, float]], seuil: float, max_themes: int) -> list[tuple[str, float, int]]:
    """Thèmes retenus : par score décroissant, au-dessus du seuil, au plus max_themes ; (topic_id, score, rang)."""
    garde = sorted((s for s in scores if s[1] >= seuil), key=lambda s: -s[1])[:max_themes]
    return [(t, round(sc, 4), i + 1) for i, (t, sc) in enumerate(garde)]


def plonger(modele: str, textes: list[str], prefixe: str, lot: int = 64):
    from sentence_transformers import SentenceTransformer

    m = SentenceTransformer(modele, device="cpu")
    return m.encode([prefixe + t for t in textes], batch_size=lot, normalize_embeddings=True, show_progress_bar=False,
                    convert_to_numpy=True)


def classer(projets: list[Projet], themes: list[Theme], modele: str, k: int = 5) -> dict[str, list[tuple[str, float]]]:
    """Les k thèmes les plus proches de chaque projet classable, avec leur score (similarité cosinus)."""
    import numpy as np

    classables = [(p, texte_projet(p)) for p in projets]
    classables = [(p, t) for p, t in classables if t]
    et = plonger(modele, [texte_theme(t) for t in themes], "passage: ")
    ep = plonger(modele, [t for _, t in classables], "query: ")
    out = {}
    for i in range(0, len(classables), 512):
        sims = ep[i:i + 512] @ et.T
        top = np.argsort(-sims, axis=1)[:, :k]
        for j, idx in enumerate(top):
            p = classables[i + j][0]
            out[p.project_id] = [(themes[x].topic_id, float(sims[j, x])) for x in idx]
    return out


def distribution(resultats: dict[str, list[tuple[str, float]]]) -> dict:
    premiers = sorted(r[0][1] for r in resultats.values() if r)
    if not premiers:
        return {}
    q = statistics.quantiles(premiers, n=20)
    return {"projets": len(premiers), "min": round(premiers[0], 4), "p10": round(q[1], 4), "p25": round(q[4], 4),
            "mediane": round(statistics.median(premiers), 4), "p75": round(q[14], 4), "p90": round(q[17], 4),
            "max": round(premiers[-1], 4)}


def echantillon(resultats: dict, projets: dict[str, Projet], themes: dict[str, Theme], n: int, graine: int = 32) -> str:
    """Échantillon à relire (CSV « ; ») : titre du projet et ses cinq thèmes les plus proches, avec leur score."""
    ids = sorted(resultats)
    random.Random(graine).shuffle(ids)
    buf = io.StringIO()
    w = csv.writer(buf, delimiter=";")
    w.writerow(["projet", "titre", "rang", "score", "theme", "sous_champ", "champ"])
    for pid in ids[:n]:
        for rang, (tid, sc) in enumerate(resultats[pid], 1):
            t = themes[tid]
            w.writerow([pid, (projets[pid].titre or projets[pid].titre_en or "")[:120], rang, f"{sc:.4f}", t.label,
                        t.subfield, t.field])
    return buf.getvalue()


PROJETS_SQL = """
select p.project_id, p.title, p.title_en, p.abstract, coalesce(p.keywords, '{}')
from app_projet p
order by p.project_id
"""


def lire_projets(conn) -> list[Projet]:
    return [Projet(r[0], r[1], r[2], r[3], list(r[4] or [])) for r in conn.execute(PROJETS_SQL).fetchall()]


def version_modele(modele: str, seuil: float, max_themes: int) -> str:
    return f"{modele.rsplit('/', 1)[-1]}|seuil={seuil}|max={max_themes}"


def ecrire(conn, themes: list[Theme], retenus: dict[str, list[tuple[str, float, int]]], version: str) -> dict:
    """Taxonomie et thèmes retenus, en une transaction : les thèmes d'une version précédente sont remplacés."""
    taxo = f"openalex-topics-{datetime.now(UTC):%Y%m%d}"
    with conn.transaction():
        conn.execute("create temporary table tmp_topic (like topic) on commit drop")
        with conn.cursor().copy("copy tmp_topic (topic_id, model_version, label, keywords, description, subfield, "
                                "field, domain) from stdin") as cp:
            for t in themes:
                cp.write_row((t.topic_id, taxo, t.label, t.keywords, t.description, t.subfield, t.field, t.domain))
        conn.execute("""insert into topic (topic_id, model_version, label, keywords, description, subfield, field,
                                           domain)
                        select topic_id, model_version, label, keywords, description, subfield, field, domain
                        from tmp_topic
                        on conflict (topic_id) do update set model_version = excluded.model_version,
                          label_fr = case when topic.label = excluded.label then topic.label_fr end,
                          label = excluded.label, keywords = excluded.keywords, description = excluded.description,
                          subfield = excluded.subfield, field = excluded.field, domain = excluded.domain""")
        retires = conn.execute("delete from project_topic").rowcount
        copie = "copy project_topic (project_id, topic_id, score, rang, model_version) from stdin"
        with conn.cursor().copy(copie) as cp:
            for pid, lst in retenus.items():
                for tid, sc, rang in lst:
                    cp.write_row((pid, tid, sc, rang, version))
        n = conn.execute("select count(*), count(distinct project_id) from project_topic").fetchone()
        conn.execute("analyze project_topic")
    return {"themes": len(themes), "liens": n[0], "projets_classes": n[1], "liens_precedents": retires}
