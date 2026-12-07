"""S28-S31 : jeux PCRI du MESRE (Horizon Europe, H2020, ERC, MSCA) sur le portail ODS.

Endpoint : https://data.enseignementsup-recherche.gouv.fr/api/explore/v2.1/catalog/datasets/<id>/exports/parquet
Catalogue : ../../../../docs/sources.md#s28
"""
from __future__ import annotations

from rpf.connectors.base import Connector

ODS_BASE = "https://data.enseignementsup-recherche.gouv.fr/api/explore/v2.1/catalog/datasets"
DATASETS = {
    "S28": "fr-esr-horizon-projects-entities",
    "S29": "fr-esr-h2020-projects-entities",
    "S30": "fr-esr-erc-projects-entities",
    "S31": "fr-esr-msca-projects-entities",
}


class PcriConnector(Connector):
    source_id = "S28"

    def fetch_raw(self):  # M2.3
        raise NotImplementedError("M2.3 : connecteurs PCRI à implémenter")

    def to_staging(self, raw_path):  # M2.3
        raise NotImplementedError("M2.3 : connecteurs PCRI à implémenter")
