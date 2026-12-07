"""S09 / S10 : ANR_01 (DOS-DGDS) et ANR_02 (DGPIE), fichiers projets + partenaires sur data.gouv.fr.

ANR_01 : https://www.data.gouv.fr/datasets/60ca2086030c7b7e52e2c02e/
ANR_02 : https://www.data.gouv.fr/datasets/60ca244980d5c4f0aecd07d1/
Les URL des ressources changent à chaque mise à jour : les résoudre via l'API data.gouv
(https://www.data.gouv.fr/api/1/datasets/<id>/) plutôt que de les coder en dur.
Catalogue : ../../../../docs/sources.md#s09
"""
from __future__ import annotations

from rpf.connectors.base import Connector

DATASETS = {"S09": "60ca2086030c7b7e52e2c02e", "S10": "60ca244980d5c4f0aecd07d1"}


class Anr01Connector(Connector):
    source_id = "S09"

    def fetch_raw(self):  # M2.2
        raise NotImplementedError("M2.2 : connecteur ANR_01 à implémenter")

    def to_staging(self, raw_path):  # M2.2
        raise NotImplementedError("M2.2 : connecteur ANR_01 à implémenter")


class Anr02Connector(Anr01Connector):
    source_id = "S10"
