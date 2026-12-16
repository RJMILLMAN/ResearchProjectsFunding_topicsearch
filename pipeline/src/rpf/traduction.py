"""Traduction en français des libellés des thèmes OpenAlex (D-34, D-32), par un modèle servi par ILaaS (S66).

Les libellés sont envoyés par lots avec leur champ disciplinaire pour le contexte. Une traduction n'est gardée que si
elle est rendue pour le bon identifiant, non vide, sans retour à la ligne et de longueur plausible ; sinon le thème
garde son libellé anglais (affiché tel quel). Écriture dans topic.label_fr, en une transaction (migration 0008).
"""

from __future__ import annotations

import json
import random

from . import llm

CONSIGNE = (
    "Tu traduis en français des libellés de thèmes de recherche de la taxonomie OpenAlex, pour un tableau de bord "
    "universitaire. Règles : traduction fidèle et concise, dans l'usage des chercheurs francophones ; garder les "
    "sigles, noms propres, noms d'espèces et formules ; majuscule au premier mot seulement (sauf noms propres et "
    "sigles) ; pas de point final. Réponds uniquement par un objet JSON dont les clés sont les identifiants reçus et "
    "les valeurs les traductions."
)


def lots(themes: list[dict], taille: int) -> list[list[dict]]:
    return [themes[i : i + taille] for i in range(0, len(themes), taille)]


def message_lot(lot: list[dict]) -> list[dict]:
    entree = {t["topic_id"]: f"{t['label']} (champ : {t.get('field') or '?'})" for t in lot}
    return [
        {"role": "system", "content": CONSIGNE},
        {"role": "user", "content": json.dumps(entree, ensure_ascii=False)},
    ]


def valider(lot: list[dict], reponse: dict) -> dict[str, str]:
    """Traductions plausibles du lot, par identifiant ; les autres sont écartées."""
    garde: dict[str, str] = {}
    for t in lot:
        v = reponse.get(t["topic_id"]) if isinstance(reponse, dict) else None
        if not isinstance(v, str):
            continue
        v = v.strip().rstrip(".").strip()
        if not v or "\n" in v or len(v) > max(160, 3 * len(t["label"])) or len(v) < 3:
            continue
        garde[t["topic_id"]] = v[0].upper() + v[1:]
    return garde


def traduire(themes: list[dict], modele: str, taille: int = 40, client=None, journal=print) -> dict[str, str]:
    """Traductions de tous les thèmes, lot par lot ; un lot en échec est signalé et laissé en anglais."""
    out: dict[str, str] = {}
    tous = lots(themes, taille)
    for i, lot in enumerate(tous, 1):
        try:
            texte = llm.discuter(message_lot(lot), modele, max_tokens=60 * len(lot) + 200, client=client)
            out.update(valider(lot, llm.lire_json(texte)))
        except llm.ErreurLLM as exc:
            journal(f"Lot {i}/{len(tous)} écarté : {exc}")
        if i % 10 == 0 or i == len(tous):
            journal(f"Lots traités : {i}/{len(tous)}, traductions gardées : {len(out)}")
    return out


def echantillon(themes: list[dict], traductions: dict[str, str], n: int = 40, graine: int = 34) -> str:
    """CSV à relire : identifiant, libellé anglais, traduction."""
    choix = random.Random(graine).sample(themes, min(n, len(themes)))
    lignes = ["topic_id;label;label_fr"]
    for t in choix:
        lignes.append(f"{t['topic_id']};{t['label']};{traductions.get(t['topic_id'], '(non traduit)')}")
    return "\n".join(lignes) + "\n"


def lire_themes(conn, tout: bool = False) -> list[dict]:
    sql = "select topic_id, label, field from topic"
    if not tout:
        sql += " where label_fr is null"
    rows = conn.execute(sql + " order by topic_id").fetchall()
    return [{"topic_id": r[0], "label": r[1], "field": r[2]} for r in rows]


def ecrire(conn, traductions: dict[str, str]) -> int:
    with conn.transaction():
        conn.execute("create temporary table tmp_fr (topic_id text primary key, label_fr text) on commit drop")
        with conn.cursor().copy("copy tmp_fr (topic_id, label_fr) from stdin") as cp:
            for k, v in traductions.items():
                cp.write_row((k, v))
        n = conn.execute(
            "update topic t set label_fr = f.label_fr from tmp_fr f where f.topic_id = t.topic_id"
        ).rowcount
    return n
