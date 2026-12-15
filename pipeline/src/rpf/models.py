"""Schéma de staging commun à tous les connecteurs.

Chaque connecteur produit des `ProjectRecord` (un par enregistrement source).
Voir ../../docs/modele-donnees.md et ../../db/schema.sql.
"""
from __future__ import annotations

from datetime import date

from pydantic import BaseModel, Field


class ParticipantRecord(BaseModel):
    raw_name: str
    role: str | None = None                      # coordinateur, partenaire, bénéficiaire...
    funded_amount: float | None = None
    rnsr: str | None = None
    siren: str | None = None
    siret: str | None = None
    pic: str | None = None
    ror: str | None = None
    paysage_id: str | None = None
    unit_code: str | None = None                 # code unité (UMR 8608...) quand la source le donne
    source_participant_id: str | None = None     # identifiant du partenaire dans la source (ANR-21-CE30-0035-02...)
    category: str | None = None                  # catégorie d'organisme publiée par la source
    city: str | None = None
    country: str | None = None
    host_institution: str | None = None          # tutelle hébergeante publiée par la source (ANR AAPG, S60)
    managing_institution: str | None = None      # tutelle gestionnaire publiée par la source (ANR AAPG, S60)


class ProjectRecord(BaseModel):
    source_id: str                               # S01, S09... (config/sources.yaml)
    source_record_id: str
    funder_id: str                               # code interne (ANR, EC, INCA...)
    grant_id_raw: str
    acronym: str | None = None
    title: str | None = None                     # titre dans la langue principale de la source (language)
    abstract: str | None = None
    title_en: str | None = None                  # titre et résumé anglais quand la source les publie à part
    abstract_en: str | None = None
    language: str | None = None
    instrument_code: str | None = None           # instrument_id de funding_instrument, si le code est reconnu
    instrument_raw: str | None = None            # code de dispositif tel qu'écrit dans la source
    instrument_detail: str | None = None         # instrument fin publié par un complément (PRC, JCJC... AAPG)
    call_year: int | None = None
    start_date: date | None = None
    end_date: date | None = None
    total_cost: float | None = None
    funded_amount: float | None = None
    currency: str = "EUR"
    grant_doi: str | None = None
    keywords: list[str] = Field(default_factory=list)
    funder_classification: list[str] = Field(default_factory=list)
    participants: list[ParticipantRecord] = Field(default_factory=list)
