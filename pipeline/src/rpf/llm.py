"""Client des modèles de langage servis par ILaaS (D-34, S66), API compatible OpenAI.

Clé : variable ILAAS_API_KEY (secret GitHub créé par le porteur), jamais affichée ni journalisée. Usage du
pipeline : traduction des libellés de thèmes OpenAlex (rpf themes traduire). Aucun service payant.
"""

from __future__ import annotations

import json
import os
import time
from typing import Any

URL = os.environ.get("ILAAS_URL", "https://llm.aristote.education/v1")


class ErreurLLM(RuntimeError):
    pass


def _cle() -> str:
    cle = os.environ.get("ILAAS_API_KEY")
    if not cle:
        raise ErreurLLM("ILAAS_API_KEY absente : secret à créer par le porteur (D-34)")
    return cle


def _client(timeout: float = 120.0):
    import httpx

    return httpx.Client(base_url=URL, headers={"Authorization": f"Bearer {_cle()}"}, timeout=timeout)


def modeles() -> list[str]:
    """Identifiants des modèles ouverts par la clé (/v1/models)."""
    with _client(30) as c:
        r = c.get("/models")
        if r.status_code != 200:
            raise ErreurLLM(f"ILaaS /models : statut {r.status_code}")
        return sorted(m["id"] for m in r.json().get("data", []))


def lire_json(texte: str) -> Any:
    """Premier objet JSON du texte (certains modèles l'entourent d'un bloc de code ou d'une phrase)."""
    debut, fin = texte.find("{"), texte.rfind("}")
    if debut < 0 or fin <= debut:
        raise ErreurLLM("réponse sans objet JSON")
    try:
        return json.loads(texte[debut : fin + 1])
    except json.JSONDecodeError as exc:
        raise ErreurLLM("réponse JSON illisible") from exc


def discuter(messages: list[dict], modele: str, max_tokens: int = 2000, essais: int = 3, client=None) -> str:
    """Une réponse du modèle, température basse, avec reprise après une erreur passagère (429, 5xx)."""
    corps = {"model": modele, "messages": messages, "temperature": 0.1, "max_tokens": max_tokens}
    propre = client is None
    c = client or _client()
    try:
        for i in range(essais):
            r = c.post("/chat/completions", json=corps)
            if r.status_code == 200:
                return r.json()["choices"][0]["message"]["content"] or ""
            if r.status_code in (429, 500, 502, 503, 504) and i < essais - 1:
                time.sleep(10 * (i + 1))
                continue
            raise ErreurLLM(f"ILaaS /chat/completions : statut {r.status_code}")
        raise ErreurLLM("ILaaS : pas de réponse")
    finally:
        if propre:
            c.close()
