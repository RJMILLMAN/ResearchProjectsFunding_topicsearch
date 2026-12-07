"""S01 : scanR, index scanr-projects (Elasticsearch public, sans clé).

Endpoint : POST https://scanr.enseignementsup-recherche.gouv.fr/api/scanr-projects/_search
Lien labo : participants[].structure.id (identifiant RNSR / Paysage).
Catalogue : ../../../../docs/sources.md#s01
"""
from __future__ import annotations

from rpf.connectors.base import Connector

ENDPOINT = "https://scanr.enseignementsup-recherche.gouv.fr/api/scanr-projects/_search"


class ScanrConnector(Connector):
    source_id = "S01"

    def fetch_raw(self):  # M2.1
        raise NotImplementedError("M2.1 : connecteur scanR à implémenter")

    def to_staging(self, raw_path):  # M2.1
        raise NotImplementedError("M2.1 : connecteur scanR à implémenter")
