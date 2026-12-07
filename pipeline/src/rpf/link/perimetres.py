"""Rattachement des participations aux organisations et aux nœuds de périmètre.

Règles : ../../../../docs/perimetres.md. Ordre de résolution : RNSR > SIRET/SIREN > PIC > ROR > Paysage.
Une participation non résolue va en review_queue ; jamais de rattachement « au plus probable ».
"""
from __future__ import annotations

RESOLUTION_ORDER = ("rnsr", "siret", "siren", "pic", "ror", "paysage_id")


def resolve(participant, referential):  # M2.6
    raise NotImplementedError("M2.6 : rattachement à implémenter")
