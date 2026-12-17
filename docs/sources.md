# Catalogue des sources

> Fichier généré par `scripts/render_sources_doc.py` à partir de [`config/sources.yaml`](../config/sources.yaml). Ne pas éditer à la main.
> Inventaire d'origine : [`docs/inventaire/Sources_projets_finances_Paris-Saclay.xlsx`](inventaire/Sources_projets_finances_Paris-Saclay.xlsx).

## Vue d'ensemble

| ID | Source | Lot | Priorité | Statut | Lien principal |
|---|---|---|---|---|---|
| [S01](#s01) | scanR : index des financements (scanr-projects) | Lot 1 (MVP) | 1 | Testé le 15/12/2026 (connecteur M2.1 : 4 714 projets pour 268 structures du périmètre UPSACLAY, 4 306 retenus après D-05 et correspondance des financeurs) | <https://scanr.enseignementsup-recherche.gouv.fr> |
| [S02](#s02) | Export des financements exposés dans scanR | Hors périmètre (parking lot) | 2 | Testé le 07/12/2026 | <https://www.data.gouv.fr/datasets/export-des-financements-exposes-dans-scanr> |
| [S03](#s03) | OpenAIRE Graph : projets | Lot 2 | 1 | Testé le 07/12/2026 | <https://graph.openaire.eu/docs/apis/graph-api/> |
| [S04](#s04) | OpenAlex : Awards (financements) et Works financés | Lot 3 | 1 | Testé le 07/12/2026 | <https://docs.openalex.org> |
| [S05](#s05) | Crossref : Grants et Open Funder Registry | Lot 3 | 2 | Testé le 07/12/2026 | <https://www.crossref.org/documentation/research-nexus/grants/> |
| [S06](#s06) | HAL : référentiels projets ANR et européens + publications liées | Lot 2 | 1 | Testé le 07/12/2026 | <https://api.archives-ouvertes.fr/docs> |
| [S07](#s07) | ORCID : section 'fundings' des profils | Hors périmètre (parking lot) | 3 | Documenté (web), non testé | <https://info.orcid.org/documentation/api-tutorials/> |
| [S08](#s08) | Dimensions (Digital Science) : Grants | Hors périmètre (parking lot) | 3 | À vérifier | <https://www.dimensions.ai> |
| [S09](#s09) | ANR_01 : projets ANR DOS et DGDS (appels génériques, AAPG, JCJC, PRCE, bilatéraux...) | Lot 1 (MVP) | 1 | Testé le 07/12/2026 | <https://www.data.gouv.fr/datasets/anr-01-projets-anr-dos-et-dgds-detail-des-projets-et-des-partenaires> |
| [S10](#s10) | ANR_02 : projets ANR DGPIE (PIA / France 2030 opérés par l'ANR) | Lot 1 (MVP) | 1 | Testé le 07/12/2026 | <https://www.data.gouv.fr/datasets/anr-02-projets-anr-dgpie-detail-des-projets-et-des-partenaires> |
| [S11](#s11) | Appels à projets ANR : projets retenus et participants identifiés (version MESR) | Hors périmètre (parking lot) | 3 | Testé le 07/12/2026 | <https://www.data.gouv.fr/datasets/appels-a-projets-anr-projets-retenus-et-participants-identifies> |
| [S12](#s12) | Fiches projets anr.fr et DOI de projets ANR | Hors périmètre (parking lot) | 3 | Testé le 07/12/2026 | <https://anr.fr> |
| [S13](#s13) | Projets de recherche appliquée en santé financés par le ministère (PHRC, PRME, PREPS, PHRIP, PRTS...) | Lot 2 | 1 | Testé le 07/12/2026 | <https://www.data.gouv.fr/datasets/projets-de-recherche-appliquee-en-sante-finances-dans-le-cadre-des-appels-a-projets-du-ministere-charge-de-la-sante> |
| [S14](#s14) | INCa : projets de recherche soutenus par l'Institut (2008-2025) | Lot 2 | 1 | Testé le 07/12/2026 | <https://www.data.gouv.fr/datasets/projets-de-recherche-soutenus-par-linstitut-2008-2025> |
| [S15](#s15) | ANRS Maladies infectieuses émergentes : résultats des appels à projets | Lot 3 | 2 | Testé le 07/12/2026 | <https://www.data.gouv.fr/datasets/resultat-aap-anrs-mie-generique-2024-1> |
| [S16](#s16) | ADEME : projets de recherche (vues détaillée et agrégée) et thèses financées | Lot 3 | 2 | Testé le 07/12/2026 | <https://data.ademe.fr> |
| [S17](#s17) | Concours d'innovation i-Lab, i-Nov, i-PhD | Lot 3 | 2 | Testé le 07/12/2026 | <https://data.enseignementsup-recherche.gouv.fr> |
| [S18](#s18) | Bpifrance : aides à l'innovation (données détaillées) | Hors périmètre (parking lot) | 2 | Documenté (web), non testé | <https://www.casd.eu/en/source/innovation/> |
| [S19](#s19) | France 2030 : cartographie des lauréats | Lot 3 | 2 | Documenté (web), non testé | <https://www.info.gouv.fr/grand-dossier/france-2030/laureats> |
| [S20](#s20) | Fonds national pour la science ouverte et CollEx-Persée : projets retenus | Hors périmètre (parking lot) | 3 | Testé le 07/12/2026 | <https://data.enseignementsup-recherche.gouv.fr> |
| [S21](#s21) | Financements publics de projets de recherche COVID-19 | Hors périmètre (parking lot) | 3 | Testé le 07/12/2026 | <https://data.enseignementsup-recherche.gouv.fr> |
| [S22](#s22) | Pôles de compétitivité et FUI | Hors périmètre (parking lot) | 3 | Testé le 07/12/2026 | <https://www.data.gouv.fr/datasets/poles-de-competitivite-nombre-de-projets-deposes-et-retenus-au-fonds-unique-interministeriel-fui-et-leur-financement-par-letat-et-les-collectivites-locales-2006-2018> |
| [S23](#s23) | Start-ups liées à l'ESR | Hors périmètre (parking lot) | 3 | Testé le 07/12/2026 | <https://data.enseignementsup-recherche.gouv.fr> |
| [S24](#s24) | Crédit d'impôt recherche / innovation / collaboration : organismes agréés | Hors périmètre (parking lot) | 3 | Testé le 07/12/2026 | <https://data.enseignementsup-recherche.gouv.fr> |
| [S25](#s25) | Financeurs sans jeu de projets ouvert (AID, DGA, CNES, ANRT/CIFRE, IUF, fondations FRM, ARC, Ligue, AFM-Téléthon, Fondation de France, Cancéropôle IdF...) | Hors périmètre (parking lot) | 2 | Testé le 07/12/2026 | <https://openalex.org> |
| [S26](#s26) | Moyens consacrés à la R&D et budgets des collectivités (statistiques) | Hors périmètre (parking lot) | 3 | Testé le 07/12/2026 | <https://data.enseignementsup-recherche.gouv.fr> |
| [S27](#s27) | CORDIS : projets et participants des programmes-cadres (FP1 à Horizon Europe) | Lot 2 | 1 | Testé le 07/12/2026 | <https://cordis.europa.eu/datalab> |
| [S28](#s28) | PCRI (MESRE) : Horizon Europe, projets lauréats et participations | Lot 1 (MVP) | 1 | Testé le 15/12/2026 (export parquet complet, 73 Mo : 25 380 projets, tous pays ; titre et résumé ; RNSR pour 2 938 participations françaises sur 13 250 ; pas de dates de début et de fin) | <https://www.data.gouv.fr/datasets/horizon-europe-projets-laureats-et-participations> |
| [S29](#s29) | PCRI (MESRE) : Horizon 2020, projets lauréats et participations | Lot 1 (MVP) | 1 | Testé le 15/12/2026 (export parquet complet, 178 Mo : 35 462 projets, tous pays ; résumé sans titre ; identifiants Paysage ou SIREN, sans RNSR ; pas de dates) | <https://www.data.gouv.fr/datasets/horizon-2020-projets-laureats-et-participations> |
| [S30](#s30) | PCRI (MESRE) : ERC, participations et projets lauréats | Lot 1 (MVP) | 1 | Testé le 15/12/2026 (export parquet, 20 Mo : 14 037 projets, tous inclus dans S28 ou S29 ; apporte le type de bourse StG, CoG, AdG, PoC, SyG) | <https://www.data.gouv.fr/datasets/pcri-erc-participations-et-projets-laureats> |
| [S31](#s31) | PCRI (MESRE) : Actions Marie Skłodowska-Curie, participations et projets lauréats | Lot 1 (MVP) | 1 | Testé le 15/12/2026 (export parquet, 56 Mo : 20 691 projets, tous inclus dans S28 ou S29 ; apporte le type d'action DN, PF-EF, SE...) | <https://www.data.gouv.fr/datasets/pcri-actions-marie-curie-participations-et-projets-laureats> |
| [S32](#s32) | PCRI (MESRE) : synthèses des projets évalués et lauréats (Horizon Europe, ERC, MSCA) | Lot 3 | 2 | Testé le 07/12/2026 | <https://www.data.gouv.fr/datasets/horizon-europe-synthese-des-projets-evalues-et-laureats> |
| [S33](#s33) | FP7 : contrats signés et participants identifiés (MESRE) | Hors périmètre (parking lot) | 3 | Testé le 07/12/2026 | <https://data.enseignementsup-recherche.gouv.fr> |
| [S34](#s34) | EU Funding & Tenders Portal (SEDIA) : Search API | Hors périmètre (parking lot) | 2 | Testé le 07/12/2026 | <https://ec.europa.eu/info/funding-tenders/opportunities/portal> |
| [S35](#s35) | Kohesio : projets de la politique de cohésion (FEDER, FSE+, FTJ) | Hors périmètre (parking lot) | 2 | Documenté (web), non testé | <https://kohesio.ec.europa.eu> |
| [S36](#s36) | Fonds européens gérés par la Région Île-de-France : liste des opérations | Lot 3 | 2 | Testé le 07/12/2026 | <https://data.iledefrance.fr> |
| [S37](#s37) | Financial Transparency System (FTS) | Hors périmètre (parking lot) | 3 | Documenté (web), non testé | <https://ec.europa.eu/budget/financial-transparency-system> |
| [S38](#s38) | keep.eu (Interreg) | Hors périmètre (parking lot) | 3 | Testé le 07/12/2026 | <https://keep.eu> |
| [S39](#s39) | DIM (Domaines d'intérêt majeur / de recherche et d'innovation majeurs) : subventions et projets | Lot 2 | 1 | Testé le 07/12/2026 | <https://data.iledefrance.fr> |
| [S40](#s40) | SESAME : équipements et plateformes scientifiques | Lot 3 | 2 | Testé le 07/12/2026 | <https://www.data.gouv.fr/datasets/subventions-equipements-et-plateformes-scientifiques-et-technologiques-sesame> |
| [S41](#s41) | Délibérations du Conseil régional et de la commission permanente | Hors périmètre (parking lot) | 2 | Testé le 07/12/2026 | <https://data.iledefrance.fr> |
| [S42](#s42) | Thèses financées avec des entreprises franciliennes et Paris Region Fellowship | Hors périmètre (parking lot) | 3 | Testé le 07/12/2026 | <https://data.iledefrance.fr> |
| [S43](#s43) | Aides de la Région aux entreprises et Innov'up | Hors périmètre (parking lot) | 3 | À vérifier | <https://data.iledefrance.fr> |
| [S44](#s44) | NIH RePORTER | Hors périmètre (parking lot) | 3 | Testé le 07/12/2026 | <https://api.reporter.nih.gov> |
| [S45](#s45) | NSF Award Search API | Hors périmètre (parking lot) | 3 | Documenté (web), non testé | <https://www.research.gov/common/webapi/awardapisearch-v1.htm> |
| [S46](#s46) | UKRI Gateway to Research | Hors périmètre (parking lot) | 3 | Testé le 07/12/2026 | <https://gtr.ukri.org> |
| [S47](#s47) | Autres financeurs étrangers (SNSF, DFG, Wellcome, HFSP, Simons, Gates...) | Hors périmètre (parking lot) | 3 | Testé le 07/12/2026 | <https://graph.openaire.eu> |
| [S48](#s48) | RNSR : Répertoire national des structures de recherche | Lot 1 (MVP) | 1 | Testé le 07/12/2026 | <https://data.enseignementsup-recherche.gouv.fr> |
| [S49](#s49) | scanR / Paysage : référentiel des organisations | Lot 1 (MVP) | 1 | Testé le 07/12/2026 | <https://scanr.enseignementsup-recherche.gouv.fr> |
| [S50](#s50) | ROR | Lot 1 (MVP) | 1 | Testé le 07/12/2026 | <https://ror.readme.io> |
| [S51](#s51) | Crossref Open Funder Registry | Lot 3 | 2 | Testé le 07/12/2026 | <https://www.crossref.org/services/funder-registry/> |
| [S52](#s52) | AuréHAL : référentiel des structures HAL | Lot 3 | 2 | Documenté (web), non testé | <https://aurehal.archives-ouvertes.fr> |
| [S53](#s53) | API Recherche d'entreprises (SIREN / SIRET) | Lot 2 | 2 | Testé le 07/12/2026 | <https://recherche-entreprises.api.gouv.fr> |
| [S54](#s54) | IdRef (ABES) | Hors périmètre (parking lot) | 3 | Documenté (web), non testé | <https://www.idref.fr> |
| [S55](#s55) | theses.fr (ABES) : thèses et contexte de financement | Hors périmètre (parking lot) | 3 | À vérifier | <https://theses.fr> |
| [S56](#s56) | Rattachements laboratoires ↔ tutelles du périmètre Paris-Saclay (OpenAlex-PartenairePrive, table data/export/cdp/laboratoires.csv) | Lot 1 (MVP) | 1 | Testé le 08/12/2026 | <https://github.com/RJMILLMAN/OpenAlex-PartenairePrive/blob/main/data/export/cdp/laboratoires.csv> |
| [S57](#s57) | Référentiel des structures CRISalid (DiBISO), table data/referentiel/structures_crisalidin.csv du projet OpenAlex-PartenairePrive | Lot 1 (MVP) | 2 | Testé le 08/12/2026 | <https://github.com/RJMILLMAN/OpenAlex-PartenairePrive/blob/main/data/referentiel/structures_crisalidin.csv> |
| [S58](#s58) | Définition du domaine du handicap à l'Université Paris-Saclay (pages institutionnelles et schéma directeur handicap 2025-2030) | Lot 1 (MVP) | 1 | Testé le 14/12/2026 (deux pages et PDF lus) | <https://www.universite-paris-saclay.fr/vie-de-campus/handicap/propos-du-handicap-luniversite-paris-saclay> |
| [S59](#s59) | ANR : jeux France 2030 complémentaires (projets IA, indicateurs de cofinancement) | Lot 3 | 3 | Documenté (relevé du porteur), non testé | <https://dataanr.opendatasoft.com> |
| [S60](#s60) | ANR : appel à projets générique (AAPG), projets, partenaires et tutelles sur data.anr.fr (complément de S09) | Lot 1 (MVP) | 1 | Testé le 15/12/2026 (exports complets, jointure avec S09 : 15 651 projets sur 15 652, 38 807 partenaires sur 38 816) | <https://data.anr.fr/pages/aapg/> |
| [S61](#s61) | ANR : lexique des actions France 2030 (codes et libellés des actions) | Lot 1 (MVP) | 2 | Testé le 15/12/2026 (export complet) | <https://data.anr.fr/pages/fr-30-liste-actions/> |
| [S62](#s62) | CRISalid : registre des organisations (crisalid-org-registry), méthode d'alias | Hors périmètre (parking lot) | 3 | Consulté le 15/12/2026 : méthode reprise (noms et alias ROR, noms courts UAI) ; aucune table d'alias publiée pour les noms des sources de financement | <https://github.com/CRISalid-esr/crisalid-org-registry> |
| [S63](#s63) | OpenAlex : taxonomie des thèmes (domains, fields, subfields, topics) | Lot 1 (MVP) | 2 | Testé le 16/12/2026 : 4 516 thèmes, JSON avec description, mots-clés et hiérarchie ; la réponse affiche un coût de 0,0001 $ par requête (23 requêtes pour la taxonomie complète, sans clé, dans l'accès gratuit d'OpenAlex : budget nul respecté) | <https://docs.openalex.org/api-entities/topics> |
| [S64](#s64) | CRISalid : crisalid-taxi, classement par plongements dans la taxonomie OpenAlex (méthode) | Hors périmètre (parking lot) | 3 | Documentation consultée le 16/12/2026 (docs/configuration.md, docs/pipeline.md) ; seule la méthode est reprise, aucun code n'est copié | <https://github.com/CRISalid-esr/crisalid-taxi> |
| [S65](#s65) | Modèle de plongements intfloat/multilingual-e5-small (Hugging Face) | Hors périmètre (parking lot) | 2 | Choisi par le porteur le 16/12/2026 (D-32) ; Hugging Face inaccessible depuis la session de l'agent, accessible depuis GitHub Actions | <https://huggingface.co/intfloat/multilingual-e5-small> |
| [S66](#s66) | ILaaS : modèles de langage servis par la fédération de l'ESR (accès API Aristote) | Hors périmètre (parking lot) | 2 | Point d'accès joignable depuis la session de l'agent le 16/12/2026 (réponse 401 sans clé, attendue) | <https://aristote.education/llm-access/> |
| [S67](#s67) | Référentiel des unités de recherche du périmètre iso de l'analyse bibliométrique (table de rattachement institutionnelle) | Lot 1 (MVP) | 1 | Testé le 16/12/2026 (empreinte, chargement local puis en production) | <https://github.com/RJMILLMAN/ResearchProjectsFunding_topicsearch/blob/main/docs/perimetres.md> |
| [S68](#s68) | Définition des périmètres du grand établissement par les tutelles des laboratoires | Lot 1 (MVP) | 1 | Testé le 17/12/2026 (classement local, puis en production) | <https://github.com/RJMILLMAN/ResearchProjectsFunding_topicsearch/blob/main/docs/perimetres.md> |

## Lot 1 (MVP)

### S01

**scanR : index des financements (scanr-projects)** (MESRE (SIES / DOAD)) : A. Agrégateurs multi-financeurs

- Financeurs couverts : Horizon 2020 (35 462), ANR (33 500), autres financements UE (28 843), FP7 (25 363), Horizon Europe (24 437), FP6 (10 107), i-LAB (3 768), SIRANo / PHRC DGOS (3 587), INCa (2 619), PIA ANR (2 385), PIA hors ANR (1 464), i-NOV (752), ANSES (664), DIM Île-de-France (389), i-PHD (274)
- Granularité : Projet + liste des participants (rôle, financement, structure résolue), budget total / financé, appel, action, mots-clés, domaines, publications liées
- Clé de rattachement labo : participants[].structure.id (identifiant Paysage / RNSR) et participants[].participant_id ; Paris-Saclay = G2qA7 (EPE, SIREN 130026024) et dV766 (ex-ComUE, SIREN 130020746)
- Couverture : FP6 à aujourd'hui selon financeur ; volume constaté : ≥ 10 000 (total exact via track_total_hits) ; 173 614 en cumul des 15 types
- Formats : JSON (Elasticsearch) ; licence : Licence Ouverte Etalab
- Endpoint : `POST https://scanr.enseignementsup-recherche.gouv.fr/api/scanr-projects/_search (requête Elasticsearch JSON). Autres index : scanr-organizations, scanr-persons, scanr-publications, scanr-patents`
- Accès MCP : Aucun MCP dédié ; dataservice référencé sur data.gouv (MCP data.gouv : get_dataservice_info)
- data.gouv.fr : dataservice 672cfc39db38d1541be152f8 ; autre portail : Index ES : scanr-projects (alias, version du 02/11/2026)
- Statut : Testé le 15/12/2026 (connecteur M2.1 : 4 714 projets pour 268 structures du périmètre UPSACLAY, 4 306 retenus après D-05 et correspondance des financeurs) ; priorité 1
- Remarques : Source pivot pour Paris-Saclay : agrège la plupart des financeurs nationaux et européens et résout déjà les participants vers les structures (RNSR/Paysage). Agrégation par type.keyword testée.
- Liens :
  - <https://scanr.enseignementsup-recherche.gouv.fr>
  - <https://scanr.enseignementsup-recherche.gouv.fr/api/scanr-projects/_search>
  - <https://www.data.gouv.fr/dataservices/672cfc39db38d1541be152f8/>

### S09

**ANR_01 : projets ANR DOS et DGDS (appels génériques, AAPG, JCJC, PRCE, bilatéraux...)** (Agence nationale de la recherche) : B. Opérateurs et financeurs nationaux (FR)

- Financeurs couverts : ANR programmes hors investissements d'avenir
- Granularité : Fichier projets + fichier partenaires (une ligne par partenaire, montant d'aide par partenaire)
- Clé de rattachement labo : Code projet ANR ; nom et code RNSR des partenaires (RNSR valide sur 47 210 lignes de partenaires sur 85 993, depuis 2010, mesuré le 15/12/2026) ; pas de SIRET
- Couverture : 2005-2009 et depuis 2010 ; volume constaté : CSV projets depuis 2010 : 137 Mo
- Formats : CSV, JSON, XLSX + notice PDF ; licence : Licence Ouverte Etalab
- Endpoint : `Fichiers statiques (ressources ci-dessous). Tabular API : https://tabular-api.data.gouv.fr/api/resources/{resource_id}/data/ (à tester sur un fichier de cette taille)`
- Accès MCP : MCP data.gouv : search_datasets / list_dataset_resources / query_resource_data
- data.gouv.fr : 60ca2086030c7b7e52e2c02e (slug anr-01-projets-anr-dos-et-dgds-detail-des-projets-et-des-partenaires) ; ressources CSV : projets 87d29a24-392e-4a29-a009-83eddcff3e66, partenaires 4b576f41-8f4a-4f0f-860a-98eca420f3b9 ; autre portail : Organisation data.gouv : agence-nationale-de-la-recherche (5ea7ceda37efc6da5b0b7d37)
- Statut : Testé le 07/12/2026 ; priorité 1
- Remarques : Mise à jour du 02/12/2026. Source primaire de référence pour l'ANR.
- Liens :
  - <https://tabular-api.data.gouv.fr/api/resources/{resource_id}/data/>
  - <https://www.data.gouv.fr/datasets/anr-01-projets-anr-dos-et-dgds-detail-des-projets-et-des-partenaires>
  - <https://www.data.gouv.fr/datasets/60ca2086030c7b7e52e2c02e/>

### S10

**ANR_02 : projets ANR DGPIE (PIA / France 2030 opérés par l'ANR)** (Agence nationale de la recherche) : B. Opérateurs et financeurs nationaux (FR)

- Financeurs couverts : Investissements d'avenir et France 2030 confiés à l'ANR : LabEx, IdEx/I-SITE, EquipEx, IHU, RHU, PEPR, ExcellencES, SFRI, Écoles universitaires de recherche...
- Granularité : Fichier projets + fichier partenaires
- Clé de rattachement labo : Code projet (ANR-10-LABX-..., ANR-22-PEXX-...) ; partenaires
- Couverture : Depuis 2010 ; volume constaté : CSV projets 5,2 Mo
- Formats : CSV, JSON, XLSX + notice PDF ; licence : Licence Ouverte Etalab
- Endpoint : `Fichiers statiques ; Tabular API data.gouv`
- Accès MCP : MCP data.gouv : search_datasets / list_dataset_resources / query_resource_data
- data.gouv.fr : 60ca244980d5c4f0aecd07d1 (slug anr-02-projets-anr-dgpie-detail-des-projets-et-des-partenaires) ; ressources CSV : projets aca6972b-577c-496a-aa26-009f81256dcb, partenaires 51cba202-da27-4f95-9337-0ff5aae7e6ae ; autre portail : n/a
- Statut : Testé le 07/12/2026 ; priorité 1
- Remarques : Mise à jour du 04/12/2026. Couvre le volet ESR de France 2030 (dont l'IdEx Paris-Saclay et les PEPR).
- Liens :
  - <https://www.data.gouv.fr/datasets/anr-02-projets-anr-dgpie-detail-des-projets-et-des-partenaires>
  - <https://www.data.gouv.fr/datasets/60ca244980d5c4f0aecd07d1/>

### S28

**PCRI (MESRE) : Horizon Europe, projets lauréats et participations** (MESRE (DOAD) d'après données Commission) : C. Union européenne

- Financeurs couverts : Horizon Europe
- Granularité : Participation x projet, retraitée pour la France (identifiants FR)
- Clé de rattachement labo : Identifiants FR (SIREN, Paysage, RNSR quand disponible)
- Couverture : 2021 à aujourd'hui ; volume constaté : 146 887
- Formats : CSV, JSON ; licence : Licence Ouverte Etalab
- Endpoint : `https://data.enseignementsup-recherche.gouv.fr/api/explore/v2.1/catalog/datasets/fr-esr-horizon-projects-entities/records`
- Accès MCP : MCP data.gouv : search_datasets / list_dataset_resources / query_resource_data
- data.gouv.fr : 6657ebeb881a38cb377c6364 ; autre portail : ODS : fr-esr-horizon-projects-entities ; voir aussi fr-esr-all-projects-signed-informations (95 369), fr-esr-all-signed-projects-collaborations (343 517)
- Statut : Testé le 15/12/2026 (export parquet complet, 73 Mo : 25 380 projets, tous pays ; titre et résumé ; RNSR pour 2 938 participations françaises sur 13 250 ; pas de dates de début et de fin) ; priorité 1
- Remarques : Version enrichie et francisée de CORDIS, à privilégier pour les entités françaises.
- Liens :
  - <https://data.enseignementsup-recherche.gouv.fr/api/explore/v2.1/catalog/datasets/fr-esr-horizon-projects-entities/records>
  - <https://www.data.gouv.fr/datasets/horizon-europe-projets-laureats-et-participations>
  - <https://www.data.gouv.fr/datasets/6657ebeb881a38cb377c6364/>
  - <https://data.enseignementsup-recherche.gouv.fr/explore/dataset/fr-esr-all-projects-signed-informations/>
  - <https://data.enseignementsup-recherche.gouv.fr/explore/dataset/fr-esr-all-signed-projects-collaborations/>
  - <https://data.enseignementsup-recherche.gouv.fr/explore/dataset/fr-esr-horizon-projects-entities/>

### S29

**PCRI (MESRE) : Horizon 2020, projets lauréats et participations** (MESRE (DOAD)) : C. Union européenne

- Financeurs couverts : Horizon 2020
- Granularité : Participation x projet
- Clé de rattachement labo : Identifiants FR
- Couverture : 2014-2020 ; volume constaté : 179 351
- Formats : CSV, JSON ; licence : Licence Ouverte Etalab
- Endpoint : `https://data.enseignementsup-recherche.gouv.fr/api/explore/v2.1/catalog/datasets/fr-esr-h2020-projects-entities/records`
- Accès MCP : MCP data.gouv : search_datasets / list_dataset_resources / query_resource_data
- data.gouv.fr : 66593e01ad8723ca657c6364 ; autre portail : ODS : fr-esr-h2020-projects-entities
- Statut : Testé le 15/12/2026 (export parquet complet, 178 Mo : 35 462 projets, tous pays ; résumé sans titre ; identifiants Paysage ou SIREN, sans RNSR ; pas de dates) ; priorité 1
- Liens :
  - <https://data.enseignementsup-recherche.gouv.fr/api/explore/v2.1/catalog/datasets/fr-esr-h2020-projects-entities/records>
  - <https://www.data.gouv.fr/datasets/horizon-2020-projets-laureats-et-participations>
  - <https://www.data.gouv.fr/datasets/66593e01ad8723ca657c6364/>
  - <https://data.enseignementsup-recherche.gouv.fr/explore/dataset/fr-esr-h2020-projects-entities/>

### S30

**PCRI (MESRE) : ERC, participations et projets lauréats** (MESRE (DOAD)) : C. Union européenne

- Financeurs couverts : ERC (StG, CoG, AdG, SyG, PoC)
- Granularité : Participation x projet
- Clé de rattachement labo : Identifiants FR
- Couverture : Depuis 2014 ; volume constaté : 17 957
- Formats : CSV, JSON ; licence : Licence Ouverte Etalab
- Endpoint : `https://data.enseignementsup-recherche.gouv.fr/api/explore/v2.1/catalog/datasets/fr-esr-erc-projects-entities/records`
- Accès MCP : MCP data.gouv : search_datasets / list_dataset_resources / query_resource_data
- data.gouv.fr : 65e92dfd2b451edf1d7ba549 ; autre portail : ODS : fr-esr-erc-projects-entities
- Statut : Testé le 15/12/2026 (export parquet, 20 Mo : 14 037 projets, tous inclus dans S28 ou S29 ; apporte le type de bourse StG, CoG, AdG, PoC, SyG) ; priorité 1
- Liens :
  - <https://data.enseignementsup-recherche.gouv.fr/api/explore/v2.1/catalog/datasets/fr-esr-erc-projects-entities/records>
  - <https://www.data.gouv.fr/datasets/pcri-erc-participations-et-projets-laureats>
  - <https://www.data.gouv.fr/datasets/65e92dfd2b451edf1d7ba549/>
  - <https://data.enseignementsup-recherche.gouv.fr/explore/dataset/fr-esr-erc-projects-entities/>

### S31

**PCRI (MESRE) : Actions Marie Skłodowska-Curie, participations et projets lauréats** (MESRE (DOAD)) : C. Union européenne

- Financeurs couverts : MSCA
- Granularité : Participation x projet
- Clé de rattachement labo : Identifiants FR
- Couverture : Depuis 2002 ; volume constaté : 65 703
- Formats : CSV, JSON ; licence : Licence Ouverte Etalab
- Endpoint : `https://data.enseignementsup-recherche.gouv.fr/api/explore/v2.1/catalog/datasets/fr-esr-msca-projects-entities/records`
- Accès MCP : MCP data.gouv : search_datasets / list_dataset_resources / query_resource_data
- data.gouv.fr : 654af9d9fc4ebd1ddeea1a02 ; autre portail : ODS : fr-esr-msca-projects-entities
- Statut : Testé le 15/12/2026 (export parquet, 56 Mo : 20 691 projets, tous inclus dans S28 ou S29 ; apporte le type d'action DN, PF-EF, SE...) ; priorité 1
- Liens :
  - <https://data.enseignementsup-recherche.gouv.fr/api/explore/v2.1/catalog/datasets/fr-esr-msca-projects-entities/records>
  - <https://www.data.gouv.fr/datasets/pcri-actions-marie-curie-participations-et-projets-laureats>
  - <https://www.data.gouv.fr/datasets/654af9d9fc4ebd1ddeea1a02/>
  - <https://data.enseignementsup-recherche.gouv.fr/explore/dataset/fr-esr-msca-projects-entities/>

### S48

**RNSR : Répertoire national des structures de recherche** (MESRE) : F. Référentiels pour le rattachement aux laboratoires

- Financeurs couverts : Sans objet (référentiel)
- Granularité : Unité, tutelles, codes, historique
- Clé de rattachement labo : Code RNSR (clé pivot vers scanR, HAL, ANR)
- Couverture : Courant + historique annuel ; volume constaté : 12 165 structures ; 4 755 actives
- Formats : CSV, JSON ; licence : Licence Ouverte Etalab
- Endpoint : `https://data.enseignementsup-recherche.gouv.fr/api/explore/v2.1/catalog/datasets/fr-esr-repertoire-national-structures-recherche/records ; https://data.enseignementsup-recherche.gouv.fr/api/explore/v2.1/catalog/datasets/fr-esr-structures-recherche-publiques-actives/records`
- Accès MCP : MCP data.gouv : search_datasets / list_dataset_resources / query_resource_data
- data.gouv.fr : n/a ; autre portail : ODS : fr-esr-repertoire-national-structures-recherche, fr-esr-structures-recherche-publiques-actives
- Statut : Testé le 07/12/2026 ; priorité 1
- Remarques : MAJ du 02/12/2026. Pivot du rattachement labo. Périmètre UPSACLAY (labos et tutelles) chargé depuis S56 (D-06, 08/12/2026). Depuis le 17/12/2026, les tutelles (type « établissement tutelle » seulement) des structures actives fondent les périmètres par tutelles (S68, révision de D-41) ; lues le 17/12/2026 par l'API tabulaire de data.gouv.fr (ressource d6c58b36-cbc0-4dac-8bff-9bb2694b010e, 4 759 structures actives), le portail du ministère restant bloqué depuis l'environnement d'exécution.
- Liens :
  - <https://data.enseignementsup-recherche.gouv.fr>
  - <https://data.enseignementsup-recherche.gouv.fr/api/explore/v2.1/catalog/datasets/fr-esr-repertoire-national-structures-recherche/records>
  - <https://data.enseignementsup-recherche.gouv.fr/api/explore/v2.1/catalog/datasets/fr-esr-structures-recherche-publiques-actives/records>
  - <https://data.enseignementsup-recherche.gouv.fr/explore/dataset/fr-esr-repertoire-national-structures-recherche/>
  - <https://data.enseignementsup-recherche.gouv.fr/explore/dataset/fr-esr-structures-recherche-publiques-actives/>

### S49

**scanR / Paysage : référentiel des organisations** (MESRE) : F. Référentiels pour le rattachement aux laboratoires

- Financeurs couverts : Sans objet
- Granularité : Organisation, identifiants externes (ROR, SIRET, UAI, IdRef, Wikidata)
- Clé de rattachement labo : id Paysage / RNSR
- Couverture : Courant ; volume constaté : 
- Formats : JSON ; licence : Licence Ouverte Etalab
- Endpoint : `POST https://scanr.enseignementsup-recherche.gouv.fr/api/scanr-organizations/_search`
- Accès MCP : Aucun MCP
- data.gouv.fr : n/a ; autre portail : Paris-Saclay : G2qA7 (EPE) et dV766 (ex-ComUE)
- Statut : Testé le 07/12/2026 ; priorité 1
- Remarques : Penser aux deux identifiants Paris-Saclay (avant / après 2020).
- Liens :
  - <https://scanr.enseignementsup-recherche.gouv.fr>
  - <https://scanr.enseignementsup-recherche.gouv.fr/api/scanr-organizations/_search>

### S50

**ROR** (Research Organization Registry) : F. Référentiels pour le rattachement aux laboratoires

- Financeurs couverts : Sans objet
- Granularité : Organisations, relations parent / enfant
- Clé de rattachement labo : ROR ID (Paris-Saclay 03xjwb503)
- Couverture : Courant ; volume constaté : 
- Formats : JSON ; licence : CC0
- Endpoint : `GET https://api.ror.org/v2/organizations?query=... ; dump Zenodo`
- Accès MCP : Aucun MCP
- data.gouv.fr : n/a ; autre portail : n/a
- Statut : Testé le 07/12/2026 ; priorité 1
- Remarques : Clé commune OpenAlex / OpenAIRE / Crossref.
- Liens :
  - <https://api.ror.org/v2/organizations?query=>
  - <https://ror.readme.io>

### S56

**Rattachements laboratoires ↔ tutelles du périmètre Paris-Saclay (OpenAlex-PartenairePrive, table data/export/cdp/laboratoires.csv)** (Université Paris-Saclay (DiReV), projet OpenAlex-PartenairePrive (liste corrigée des laboratoires, tutelles CRISalid, validation DiReV du 19/11/2026)) : F. Référentiels pour le rattachement aux laboratoires

- Financeurs couverts : Sans objet (référentiel)
- Granularité : Laboratoire (RNSR) : tutelles du périmètre avec nature (EPE, UNIV, GE, organisme), rôle et année de début ; autres tutelles ; graduate schools ; fédérations ; identifiant OpenAlex ; validation DiReV
- Clé de rattachement labo : Code RNSR
- Couverture : État consolidé au 25/11/2026 (export), lu au commit 2d56681 du 04/12/2026 ; volume constaté : 259 laboratoires, dont 258 avec un RNSR valide (75 594 octets)
- Formats : CSV (UTF-8, valeurs multiples séparées par « | ») ; licence : Usage interne Université Paris-Saclay (dépôt privé) ; table non recopiée dans ce dépôt public
- Endpoint : `Fichier data/export/cdp/laboratoires.csv du dépôt privé RJMILLMAN/OpenAlex-PartenairePrive, lu depuis un clone local ; SHA-256 94d1a7b8195bdc9bd3a3c3a415b51f7d2b38d7b3d4bf5a57376d59c447373578`
- Accès MCP : Aucun
- data.gouv.fr : n/a ; autre portail : n/a
- Statut : Testé le 08/12/2026 ; priorité 1
- Remarques : Source de vérité du périmètre UPSACLAY (décision D-06 du 08/12/2026). Chargée par `rpf referentiel perimetre` (pipeline/src/rpf/link/referentiel.py), empreinte contrôlée à chaque lecture. Ne donne pas le rattachement aux facultés.
- Liens :
  - <https://github.com/RJMILLMAN/OpenAlex-PartenairePrive/blob/main/data/export/cdp/laboratoires.csv>
  - <https://github.com/RJMILLMAN/OpenAlex-PartenairePrive/blob/main/data/export/Dictionnaire.md>

### S57

**Référentiel des structures CRISalid (DiBISO), table data/referentiel/structures_crisalidin.csv du projet OpenAlex-PartenairePrive** (Université Paris-Saclay (DiBISO), référentiel CRISalid du 13/10/2026, figé dans le projet OpenAlex-PartenairePrive) : F. Référentiels pour le rattachement aux laboratoires

- Financeurs couverts : Sans objet (référentiel)
- Granularité : Institutions (EPE, universités membres associées, établissements-composantes), graduate schools, fédérations et unités : tutelles (participations, rôle, date), inclusions dans les graduate schools, RNSR, ROR
- Clé de rattachement labo : Code RNSR (colonne nns)
- Couverture : État du 13/10/2026 ; volume constaté : 267 lignes (7 institutions, 18 graduate schools, 7 fédérations, 235 unités) ; aucune faculté
- Formats : CSV irrégulier (lignes terminées par « ; ») : lecture par lire_crisalid() du projet source ; licence : Usage interne Université Paris-Saclay (dépôt privé) ; table non recopiée dans ce dépôt public
- Endpoint : `Fichier data/referentiel/structures_crisalidin.csv du dépôt privé RJMILLMAN/OpenAlex-PartenairePrive, lu depuis un clone local ; SHA-256 9e4a3704abbad65c2154b43b4f1c988d55a1544d68b4936d9a7d626b2052c950`
- Accès MCP : Aucun
- data.gouv.fr : n/a ; autre portail : n/a
- Statut : Testé le 08/12/2026 ; priorité 2
- Remarques : Contrôle croisé des tutelles des structures en revue (D-14, 08/12/2026). Ne contient pas le rattachement aux facultés. Non chargé en base.
- Liens :
  - <https://github.com/RJMILLMAN/OpenAlex-PartenairePrive/blob/main/data/referentiel/structures_crisalidin.csv>

### S58

**Définition du domaine du handicap à l'Université Paris-Saclay (pages institutionnelles et schéma directeur handicap 2025-2030)** (Université Paris-Saclay) : G. Définitions thématiques

- Financeurs couverts : Sans objet (définition thématique)
- Granularité : Textes de cadrage ; traduits en requête versionnée en sept blocs (config/requetes/handicap.yaml)
- Clé de rattachement labo : Sans objet
- Couverture : Schéma directeur handicap 2025-2030 (version publiée sur le site) ; volume constaté : 2 pages web, 1 document PDF
- Formats : HTML, PDF ; licence : Pages publiques de l'Université Paris-Saclay ; seuls les termes de recherche sont repris
- Endpoint : `Pages web et PDF ci-dessous ; termes de la requête repris du recensement bibliométrique interne du 25/11/2026`
- Accès MCP : Aucun
- data.gouv.fr : n/a ; autre portail : n/a
- Statut : Testé le 14/12/2026 (deux pages et PDF lus) ; priorité 1
- Remarques : Cas de référence et test d'acceptation (D-17). Axe 4, action 1 du schéma directeur : recenser chaque année les recherches dans le domaine du handicap (indicateur : nombre de chercheurs identifiés). Le recensement bibliométrique (publications et thèses) qui a produit la requête reste interne et n'est pas versé dans ce dépôt.
- Liens :
  - <https://www.universite-paris-saclay.fr/vie-de-campus/handicap/propos-du-handicap-luniversite-paris-saclay>
  - <https://www.universite-paris-saclay.fr/vie-de-campus/handicap/recherche-autour-du-handicap>
  - <https://www.universite-paris-saclay.fr/sites/default/files/2026-03/Sch%C3%A9ma%20directeur%20handicap_VF_charte.pdf>

### S60

**ANR : appel à projets générique (AAPG), projets, partenaires et tutelles sur data.anr.fr (complément de S09)** (ANR) : B. Opérateurs et financeurs nationaux (FR)

- Financeurs couverts : ANR (AAPG seulement)
- Granularité : Projet (instrument PRC, PRCE, JCJC, PRCI, PRME, comité d'évaluation) ; partenaire (tutelles hébergeante et gestionnaire, catégories, RNSR du laboratoire)
- Clé de rattachement labo : Code projet ANR et code partenaire, identiques à ceux de S09 ; RNSR identique à S09 sur 32 262 partenaires, divergent sur 3, aucun RNSR en plus (mesuré le 15/12/2026)
- Couverture : AAPG, éditions 2014 à 2025 (l'édition 2026 manque au 15/12/2026) ; volume constaté : 15 652 projets, 38 816 partenaires ; exports CSV de 8,7 Mo et 22,6 Mo (15/12/2026)
- Formats : CSV, JSON (API Opendatasoft) ; licence : Open Database License (ODbL 1.0), relevée dans les métadonnées des jeux le 15/12/2026 ; voir D-20
- Endpoint : `GET https://data.anr.fr/api/explore/v2.1/catalog/datasets/{aapg-projets|tutelles-aapg0}/exports/csv?delimiter=%3B`
- Accès MCP : Aucun MCP
- data.gouv.fr : n/a ; autre portail : data.anr.fr (Opendatasoft)
- Statut : Testé le 15/12/2026 (exports complets, jointure avec S09 : 15 651 projets sur 15 652, 38 807 partenaires sur 38 816) ; priorité 1
- Remarques : Signalé par le porteur le 15/12/2026, intégré par D-19 comme complément de S09 et non comme source de projets (connecteur pipeline/src/rpf/connectors/anr_aapg.py). Apport : instrument fin, comité, tutelles. Le jeu aapg-partenaires duplique tutelles-aapg0 avec moins de colonnes : non utilisé. Aucune colonne nominative.
- Liens :
  - <https://data.anr.fr/pages/aapg/>
  - <https://data.anr.fr/explore/assets/aapg-projets/view/?orderBy=edition+ASC>
  - <https://data.anr.fr/explore/assets/aapg-partenaires/view/?orderBy=edition+ASC>
  - <https://data.anr.fr/explore/assets/tutelles-aapg0/view/>
  - <https://data.anr.fr/api/explore/v2.1/catalog/datasets/aapg-projets/exports/csv?delimiter=%3B>
  - <https://data.anr.fr/api/explore/v2.1/catalog/datasets/tutelles-aapg0/exports/csv?delimiter=%3B>

### S61

**ANR : lexique des actions France 2030 (codes et libellés des actions)** (ANR) : B. Opérateurs et financeurs nationaux (FR)

- Financeurs couverts : ANR pour l'État (PIA, France 2030)
- Granularité : Action : code historique, nom, type d'action (Recherche, Formation, Équipement, Valorisation, Structuration)
- Clé de rattachement labo : Aucune : référentiel de libellés ; le code rejoint les codes d'action de S10 (158 codes sur 166, 2 416 projets sur 2 828, mesuré le 15/12/2026)
- Couverture : Actions PIA et France 2030 ; volume constaté : 159 actions (15/12/2026)
- Formats : CSV, JSON (API Opendatasoft) ; licence : Open Database License (ODbL 1.0) ; voir D-20
- Endpoint : `GET https://data.anr.fr/api/explore/v2.1/catalog/datasets/ods_france2030-actions/exports/csv?delimiter=%3B`
- Accès MCP : Aucun MCP
- data.gouv.fr : n/a ; autre portail : data.anr.fr (Opendatasoft)
- Statut : Testé le 15/12/2026 (export complet) ; priorité 2
- Remarques : Signalé par le porteur le 15/12/2026, intégré par D-29 (15/12/2026) comme complément de S10 pour les libellés des dispositifs ANR:PIA, qui n'avaient que leur code (pipeline/src/rpf/link/libelles.py, rpf referentiel libelles --telecharger). Codes absents du lexique, gardés tels quels : CAMP, SACL, CARN, F2II, ACVT, FTAP, APCC, AUTO.
- Liens :
  - <https://data.anr.fr/pages/fr-30-liste-actions/>
  - <https://data.anr.fr/api/explore/v2.1/catalog/datasets/ods_france2030-actions/exports/csv?delimiter=%3B>

### S63

**OpenAlex : taxonomie des thèmes (domains, fields, subfields, topics)** (OurResearch) : F. Référentiels pour le rattachement aux laboratoires

- Financeurs couverts : Aucun (référentiel thématique)
- Granularité : Thème (topic) : identifiant, nom, description, mots-clés, sous-champ, champ, domaine (environ 4 500 thèmes, 252 sous-champs, 26 champs, 4 domaines)
- Clé de rattachement labo : Aucune : référentiel de classement des projets (D-32)
- Couverture : Version courante de la taxonomie ; volume constaté : Environ 4 500 thèmes
- Formats : JSON (API) ; licence : CC0
- Endpoint : `GET https://api.openalex.org/topics?per-page=200&page=N&select=id,display_name,description,keywords,subfield,field,domain (pages numérotées : la pagination par curseur demande une clé au-delà de la première page)`
- Accès MCP : MCP OpenAlex : search_entities (topics), get_entity
- data.gouv.fr : n/a ; autre portail : OpenAlex (api.openalex.org)
- Statut : Testé le 16/12/2026 : 4 516 thèmes, JSON avec description, mots-clés et hiérarchie ; la réponse affiche un coût de 0,0001 $ par requête (23 requêtes pour la taxonomie complète, sans clé, dans l'accès gratuit d'OpenAlex : budget nul respecté) ; priorité 2
- Remarques : Promue au lot 1 par D-32 (15/12/2026) pour la seule taxonomie ; les données de publications et de financements d'OpenAlex (S04) restent au lot 3. Libellés en anglais, tels que publiés.
- Liens :
  - <https://docs.openalex.org/api-entities/topics>
  - <https://api.openalex.org/topics>

### S67

**Référentiel des unités de recherche du périmètre iso de l'analyse bibliométrique (table de rattachement institutionnelle)** (Université Paris-Saclay, Direction de la Recherche et de la Valorisation) : F. Référentiels pour le rattachement aux laboratoires

- Financeurs couverts : Sans objet (référentiel)
- Granularité : Une ligne par unité OpenAlex : identifiant DiReV, sigle, RNSR, état (active ou fermée), niveau (institution, unité, équipe), ensembles du grand établissement, faculté, établissement-composante, organismes
- Clé de rattachement labo : Code RNSR (sigle exact pour les unités sans RNSR déjà présentes au périmètre)
- Couverture : État transmis le 16/12/2026 ; volume constaté : 484 lignes, dont 223 unités chargées avec la variante A de D-41 (111 331 octets)
- Formats : CSV (Windows-1252 ou UTF-8, séparateur point-virgule, valeurs multiples séparées par « | ») ; licence : Usage interne Université Paris-Saclay ; table non recopiée dans ce dépôt public
- Endpoint : `Fichier interne lu depuis un chemin local ; SHA-256 0499e87a91c1e7362e1250e094acf2d3715b7f0a0cecd80c871f1e6b67ff76f8`
- Accès MCP : Aucun
- data.gouv.fr : n/a ; autre portail : n/a
- Statut : Testé le 16/12/2026 (empreinte, chargement local puis en production) ; priorité 1
- Remarques : A remplacé S56 pour les laboratoires du périmètre du 16/12/2026 (D-41, variante A) au 17/12/2026. Depuis la révision de D-41 (17/12/2026, S68), seules ses colonnes faculté et établissement-composante sont reprises, pour les structures de S56 ; `rpf referentiel iso` reste disponible. Les institutions (SIREN) restent celles de config/referentiels/upsaclay_institutions.yaml.
- Liens :
  - <https://github.com/RJMILLMAN/ResearchProjectsFunding_topicsearch/blob/main/docs/perimetres.md>

### S68

**Définition des périmètres du grand établissement par les tutelles des laboratoires** (Université Paris-Saclay, Direction de la Recherche et de la Valorisation) : F. Référentiels pour le rattachement aux laboratoires

- Financeurs couverts : Sans objet (référentiel)
- Granularité : Un périmètre par catégorie d'établissement tutelle : périmètre composantes, établissements composantes, organismes de recherche partenaires, universités associées (hors grand établissement)
- Clé de rattachement labo : Tutelles RNSR des laboratoires (S48), dans l'ordre de la cascade
- Couverture : Définition transmise le 17/12/2026 ; volume constaté : 15 établissements dans quatre périmètres ; deux exceptions signalées, conformes à la cascade
- Formats : XLSX (tableau de définition) ; licence : Usage interne Université Paris-Saclay ; définition résumée dans config/perimetres_tutelles.yaml
- Endpoint : `Fichier interne ; classement des 258 structures lu depuis un chemin local (SHA-256 e12d39c9376c11874b743fddab5e930c49a552e0b6af34e636f31fa7672a2b23)`
- Accès MCP : Aucun
- data.gouv.fr : n/a ; autre portail : n/a
- Statut : Testé le 17/12/2026 (classement local, puis en production) ; priorité 1
- Remarques : Révision de D-41 validée par le porteur le 17/12/2026 : chargée par `rpf referentiel tutelles` (pipeline/src/rpf/link/referentiel_tutelles.py), structures du référentiel consolidé (S56), faculté et établissement-composante de S67, tutelles du RNSR (S48).
- Liens :
  - <https://github.com/RJMILLMAN/ResearchProjectsFunding_topicsearch/blob/main/docs/perimetres.md>
  - <https://github.com/RJMILLMAN/ResearchProjectsFunding_topicsearch/blob/main/config/perimetres_tutelles.yaml>


## Lot 2

### S03

**OpenAIRE Graph : projets** (OpenAIRE AMKE) : A. Agrégateurs multi-financeurs

- Financeurs couverts : EC (132 272 dont 29 621 avec participant FR), ANR (37 225), INCa (2 206), UKRI, NIH, NSF, Wellcome, SNSF, DFG...
- Granularité : Projet (code, acronyme, financeur, funding stream, montant), liens projet-organisation et projet-produits de recherche
- Clé de rattachement labo : rel_organization_id (OpenOrgs) ; Paris-Saclay = openorgs____::73cf8de68002e3784cb71b0517d9bfbe ; recherche par ROR via pids
- Couverture : FP5 à aujourd'hui ; ANR depuis 2005 ; volume constaté : Voir financeurs
- Formats : JSON ; licence : CC-BY
- Endpoint : `GET https://api.openaire.eu/graph/v3/projects?fundingShortName=ANR&relOrganizationId=... (v3 testé ; v1/v2 répondent 405). API historique : https://api.openaire.eu/search/projects`
- Accès MCP : Alien MCP : openaire_search_projects, openaire_get_project, openaire_get_project_outputs, openaire_search_organizations, openaire_rank_organizations_by_output
- data.gouv.fr : n/a ; autre portail : Dumps complets du Graph sur Zenodo (communauté OpenAIRE Graph)
- Statut : Testé le 07/12/2026 ; priorité 1
- Remarques : Liens projet-organisation lacunaires : 38 projets via l'ID OpenOrgs de Paris-Saclay contre 394 via rel_organization_name 'Université Paris-Saclay' et 47 via 'UNIVERSITE PARIS-SACLAY'. Toujours combiner ID, variantes de nom et ROR.
- Liens :
  - <https://api.openaire.eu/graph/v3/projects?fundingShortName=ANR&relOrganizationId=>
  - <https://api.openaire.eu/search/projects>
  - <https://graph.openaire.eu/docs/apis/graph-api/>
  - <https://api.openaire.eu/graph/v3/organizations?pid=>

### S06

**HAL : référentiels projets ANR et européens + publications liées** (CCSD) : A. Agrégateurs multi-financeurs

- Financeurs couverts : ANR (référentiel anrproject : 37 250) ; projets européens (référentiel europeanproject : 138 126)
- Granularité : Projets référencés et dépôts déclarant un projet ; dans la collection UNIV-PARIS-SACLAY : 36 751 dépôts avec projet ANR, 9 572 avec projet européen
- Clé de rattachement labo : Collection HAL (UNIV-PARIS-SACLAY, collections de labos) ; structId (AuréHAL)
- Couverture : Depuis 2005 ; volume constaté : Voir contenu
- Formats : JSON, XML, CSV (Solr) ; licence : Licence Ouverte (métadonnées)
- Endpoint : `GET https://api.archives-ouvertes.fr/ref/anrproject/?q=... ; recherche publique https://hal.science/search/index/?q=anrProjectReference_s:"{CODE}" ; /ref/europeanproject/ ; GET https://api.archives-ouvertes.fr/search/UNIV-PARIS-SACLAY/?fq=anrProjectReference_s:*`
- Accès MCP : Aucun MCP
- data.gouv.fr : n/a ; autre portail : Collection : UNIV-PARIS-SACLAY
- Statut : Testé le 07/12/2026 ; priorité 1
- Remarques : Permet de remonter directement aux laboratoires via les collections HAL de labos ; bon complément de scanR pour l'ANR.
- Liens :
  - <https://api.archives-ouvertes.fr/docs>
  - <https://api.archives-ouvertes.fr/ref/anrproject/?q=>
  - <https://api.archives-ouvertes.fr/search/UNIV-PARIS-SACLAY/?fq=anrProjectReference_s:*>

### S13

**Projets de recherche appliquée en santé financés par le ministère (PHRC, PRME, PREPS, PHRIP, PRTS...)** (Ministère chargé de la santé (DGOS)) : B. Opérateurs et financeurs nationaux (FR)

- Financeurs couverts : PHRC national et interrégional, PRME, PREPS, PHRIP, PRTS, PHRC-K (avec l'INCa)
- Granularité : Projets financés par appel, établissement porteur (CHU / AP-HP)
- Clé de rattachement labo : Établissement de santé porteur (FINESS / nom) ; labos via équipes hospitalo-universitaires
- Couverture : Plusieurs millésimes (13 fichiers) ; volume constaté : 
- Formats : CSV / XLSX ; licence : Licence Ouverte Etalab
- Endpoint : `Fichiers statiques ; Tabular API data.gouv`
- Accès MCP : MCP data.gouv : search_datasets / list_dataset_resources / query_resource_data
- data.gouv.fr : 646cbff5541af15c423811cf ; autre portail : scanR type 'SIRANo' (3 587 projets)
- Statut : Testé le 07/12/2026 ; priorité 1
- Remarques : Important pour les labos santé Paris-Saclay rattachés à l'AP-HP (Bicêtre, Béclère, Paul-Brousse, Ambroise-Paré, Raymond-Poincaré) et à Gustave Roussy.
- Liens :
  - <https://www.data.gouv.fr/datasets/projets-de-recherche-appliquee-en-sante-finances-dans-le-cadre-des-appels-a-projets-du-ministere-charge-de-la-sante>
  - <https://www.data.gouv.fr/datasets/646cbff5541af15c423811cf/>

### S14

**INCa : projets de recherche soutenus par l'Institut (2008-2025)** (Institut national du cancer) : B. Opérateurs et financeurs nationaux (FR)

- Financeurs couverts : INCa (PLBIO, PRT-K, PHRC-K en lien DGOS, SHS-E-SP, PEDIA...), certains programmes cofinancés (Ligue, ARC, ITMO Cancer)
- Granularité : Projet, programme, coordinateur, établissement, montant
- Clé de rattachement labo : Établissement / équipe du coordinateur
- Couverture : 2008-2025 ; volume constaté : 
- Formats : XLSX / CSV ; licence : Licence Ouverte v2.0 (fiche data.gouv, vérifiée le 07/12/2026)
- Endpoint : `Fichiers statiques ; Tabular API data.gouv ; aussi OpenAIRE fundingShortName=INCa`
- Accès MCP : MCP data.gouv : search_datasets / list_dataset_resources / query_resource_data ; Alien MCP : openaire_search_projects(funding_short_name=['INCa'])
- data.gouv.fr : 6926cb13a0a75442b3f7e987 (slug projets-de-recherche-soutenus-par-linstitut-2008-2025) ; autre portail : Organisation data.gouv : institut-national-du-cancer ; scanR type 'INCa' (2 619)
- Statut : Testé le 07/12/2026 ; priorité 1
- Remarques : Remplace les jeux millésimés antérieurs (2008-2019, 2020-2021, 2022).
- Liens :
  - <https://www.data.gouv.fr/datasets/projets-de-recherche-soutenus-par-linstitut-2008-2025>
  - <https://www.data.gouv.fr/datasets/6926cb13a0a75442b3f7e987/>

### S27

**CORDIS : projets et participants des programmes-cadres (FP1 à Horizon Europe)** (Office des publications de l'UE / Commission) : C. Union européenne

- Financeurs couverts : Horizon Europe (ERC, MSCA, EIC, Clusters, Widening...), H2020, FP7, FP6...
- Granularité : Projet, participants (PIC, rôle, contribution UE), résultats, publications
- Clé de rattachement labo : PIC des organisations (Paris-Saclay PIC 897067059 ; chaque labo hébergé par une tutelle : CNRS, CEA, Inria, Inserm...)
- Couverture : 1984 à aujourd'hui ; volume constaté : 
- Formats : CSV / XLSX / JSON zippés ; RDF ; licence : CC-BY 4.0
- Endpoint : `Téléchargements data.europa.eu (slugs ci-contre) ; SPARQL EURIO : https://cordis.europa.eu/datalab/sparql-endpoint ; Data Extraction Tool (compte EU Login) ; DOI projets 10.3030/{grantId}`
- Accès MCP : Indirect : Alien MCP (projets EC via OpenAIRE, alimenté par CORDA)
- data.gouv.fr : n/a ; autre portail : data.europa.eu : cordis-eu-research-projects-under-horizon-europe-2021-2027, cordish2020projects, cordisfp7projects, cordisfp6projects, cordisref-data, named-graphs-from-eurio-knowledge-graph
- Statut : Testé le 07/12/2026 ; priorité 1
- Remarques : Source primaire UE. Les participants sont des entités juridiques (tutelles), pas des labos : le rattachement labo passe par HAL / scanR / OpenAlex. Fichier project.csv utilisé depuis le 15/12/2026 comme complément de S28 à S31 (D-22, pipeline/src/rpf/connectors/cordis.py) : titre, dates, coût total, DOI ; jointure 35 387 projets H2020 sur 35 462, 23 211 Horizon Europe sur 25 380 (manquent surtout des projets 2023-2026). Participants et résultats restent au lot 2.
- Liens :
  - <https://cordis.europa.eu/datalab>
  - <https://cordis.europa.eu/project/id/{grantId}>
  - <https://cordis.europa.eu/datalab/sparql-endpoint>
  - <https://cordis.europa.eu/data/cordis-HORIZONprojects-csv.zip>
  - <https://cordis.europa.eu/data/cordis-h2020projects-csv.zip>
  - <https://data.europa.eu/data/datasets/cordis-eu-research-projects-under-horizon-europe-2021-2027>
  - <https://data.europa.eu/data/datasets/cordish2020projects>
  - <https://data.europa.eu/data/datasets/cordisfp7projects>
  - <https://data.europa.eu/data/datasets/cordisfp6projects>
  - <https://data.europa.eu/data/datasets/cordisref-data>
  - <https://data.europa.eu/data/datasets/named-graphs-from-eurio-knowledge-graph>

### S39

**DIM (Domaines d'intérêt majeur / de recherche et d'innovation majeurs) : subventions et projets** (Région Île-de-France) : D. Région Île-de-France et territoires

- Financeurs couverts : DIM régionaux (allocations doctorales, post-docs, équipements, projets)
- Granularité : Subventions par projet / bénéficiaire ; pour DIM MAP et PAMIR : projets, entités, rôles
- Clé de rattachement labo : Nom du labo / établissement ; entite_acronyme pour MAP et PAMIR
- Couverture : 2010-2014 (subventions) ; 2017-2021 (MAP) ; 2022-2024 (PAMIR) ; volume constaté : Subventions 2010-2014 : 1 919 ; MAP 207 ; PAMIR 182 ; scanR 'DIM Ile-de-France' 389
- Formats : CSV, JSON ; licence : Licence Ouverte Etalab
- Endpoint : `https://data.iledefrance.fr/api/explore/v2.1/catalog/datasets/soutien_recherche_dim_subventions_2010_a_2014/records ; idem soutien-recherche-projets-finances-dim-map, pamir-projets-finances, pamir-entites-partenariat, pamir-role-entites, entites-constituant-les-domaines-dinteret-majeur-labellises`
- Accès MCP : MCP data.gouv (versions moissonnées)
- data.gouv.fr : 59591551a3a7291dcf9c8066 (DIM 2010-2014) ; 674a8e4d9d1a19af3a9636ba (PAMIR entités) ; 674a8dfb9d1a19af3a9636b9 (PAMIR projets déposés) ; autre portail : data.iledefrance.fr : voir endpoint
- Statut : Testé le 07/12/2026 ; priorité 1
- Remarques : Couverture hétérogène selon les DIM ; compléter via scanR (type DIM) et OpenAlex (funder F4320322263).
- Liens :
  - <https://data.iledefrance.fr>
  - <https://data.iledefrance.fr/api/explore/v2.1/catalog/datasets/soutien_recherche_dim_subventions_2010_a_2014/records>
  - <https://www.data.gouv.fr/datasets/59591551a3a7291dcf9c8066/>
  - <https://www.data.gouv.fr/datasets/674a8e4d9d1a19af3a9636ba/>
  - <https://www.data.gouv.fr/datasets/674a8dfb9d1a19af3a9636b9/>
  - <https://data.iledefrance.fr/explore/dataset/soutien_recherche_dim_subventions_2010_a_2014/>

### S53

**API Recherche d'entreprises (SIREN / SIRET)** (DINUM) : F. Référentiels pour le rattachement aux laboratoires

- Financeurs couverts : Sans objet
- Granularité : Entreprises et établissements publics
- Clé de rattachement labo : SIREN / SIRET
- Couverture : Courant ; volume constaté : 
- Formats : JSON ; licence : Licence Ouverte
- Endpoint : `GET https://recherche-entreprises.api.gouv.fr/search?q=...`
- Accès MCP : MCP data.gouv : get_dataservice_info
- data.gouv.fr : dataservice 672cf684c3488a0c533f7094 ; autre portail : n/a
- Statut : Testé le 07/12/2026 ; priorité 2
- Remarques : Résolution des partenaires ANR / Bpifrance / FEDER.
- Liens :
  - <https://recherche-entreprises.api.gouv.fr>
  - <https://recherche-entreprises.api.gouv.fr/search?q=>
  - <https://www.data.gouv.fr/dataservices/672cf684c3488a0c533f7094/>


## Lot 3

### S04

**OpenAlex : Awards (financements) et Works financés** (OurResearch) : A. Agrégateurs multi-financeurs

- Financeurs couverts : 931 financeurs FR indexés ; ANR 50 837 awards ; EC, ERC, MSCA, FEDER, INCa, FRM, ARC, Ligue, Bpifrance, Région IdF...
- Granularité : Award : identifiant financeur, montant (souvent vide), dates, funded_outputs, investigateurs (souvent vides) ; Works : financeurs et awards déclarés dans les remerciements
- Clé de rattachement labo : institutions.id (Paris-Saclay I277688954, ROR 03xjwb503) côté publications ; pas d'affiliation fiable côté award
- Couverture : Toutes périodes ; volume constaté : 15,3 M awards ; 32 483 publications Paris-Saclay financées ANR
- Formats : JSON ; licence : CC0 ; la réponse API affiche désormais un champ cost_usd : vérifier les conditions (clé API, quotas) avant extraction massive
- Endpoint : `GET https://api.openalex.org/awards?filter=funder.id:F4320320883 ; GET https://api.openalex.org/works?filter=institutions.id:I277688954,funders.id:F... ; GET https://api.openalex.org/funders`
- Accès MCP : MCP OpenAlex : search_entities (funders, institutions), search_works, group_works (dimension funder), analyze_works, calculate_works (OQL), get_entity
- data.gouv.fr : n/a ; autre portail : Funder IDs : voir onglet Financeurs
- Statut : Testé le 07/12/2026 ; priorité 1
- Remarques : Indispensable pour les financements non couverts ailleurs (fondations, AID, CNES, ANRT/CIFRE, IUF) via les remerciements des publications. Biais : seuls les financements déclarés dans des publications indexées.
- Liens :
  - <https://api.openalex.org/awards?filter=funder.id:F4320320883>
  - <https://api.openalex.org/funders>
  - <https://api.openalex.org/works?filter=institutions.id:I277688954>
  - <https://docs.openalex.org>

### S05

**Crossref : Grants et Open Funder Registry** (Crossref) : A. Agrégateurs multi-financeurs

- Financeurs couverts : Financeurs déposant des DOI de projets : ANR (membre 57361, préfixe 10.67599), ERC / Commission (DOI CORDIS 10.3030), Wellcome, etc.
- Granularité : Notice de projet (DOI, financeur, montant, investigateurs, dates) ; registre des financeurs (Funder ID)
- Clé de rattachement labo : DOI de projet ; Funder ID (ex. ANR 501100001665)
- Couverture : Récent (dépôts grants depuis 2019 environ) ; volume constaté : 
- Formats : JSON ; licence : Métadonnées CC0
- Endpoint : `GET https://api.crossref.org/works?filter=type:grant,prefix:10.67599 ; GET https://api.crossref.org/funders?query=... ; GET https://api.crossref.org/prefixes/10.67599`
- Accès MCP : Aucun MCP
- data.gouv.fr : n/a ; autre portail : Préfixe ANR : 10.67599
- Statut : Testé le 07/12/2026 ; priorité 2
- Remarques : Les DOI ANR (ex. 10.67599/anr-26-ce40-0732) remontent dans OpenAlex (provenance crossref_work) : clé de jointure propre entre code ANR, publications et projets.
- Liens :
  - <https://api.crossref.org/funders?query=>
  - <https://api.crossref.org/prefixes/10.67599>
  - <https://api.crossref.org/works?filter=type:grant>
  - <https://www.crossref.org/documentation/research-nexus/grants/>

### S15

**ANRS Maladies infectieuses émergentes : résultats des appels à projets** (ANRS MIE (Inserm)) : B. Opérateurs et financeurs nationaux (FR)

- Financeurs couverts : ANRS MIE : appels génériques, COVID long, PRFI, PEPR MIE
- Granularité : Liste des projets retenus par appel
- Clé de rattachement labo : Porteur / équipe
- Couverture : 2021-2024 ; volume constaté : Un jeu par appel
- Formats : CSV / XLSX ; licence : Non spécifiée sur data.gouv (à clarifier avant rediffusion)
- Endpoint : `Fichiers statiques`
- Accès MCP : MCP data.gouv : search_datasets / list_dataset_resources / query_resource_data
- data.gouv.fr : Ex. 65d47605be8b7842f8c94c87 (resultat-aap-anrs-mie-generique-2024-1), 65dc54f938c8a85dceb14f6c (resultat-aap-anrs-mie-pepr-2023) ; série 'Résultat AAP ANRS MIE' (10 jeux) ; autre portail : n/a
- Statut : Testé le 07/12/2026 ; priorité 2
- Remarques : À compiler en boucle via search_datasets('ANRS').
- Liens :
  - <https://www.data.gouv.fr/datasets/resultat-aap-anrs-mie-generique-2024-1>
  - <https://www.data.gouv.fr/datasets/65d47605be8b7842f8c94c87/>
  - <https://www.data.gouv.fr/datasets/65dc54f938c8a85dceb14f6c/>

### S16

**ADEME : projets de recherche (vues détaillée et agrégée) et thèses financées** (ADEME) : B. Opérateurs et financeurs nationaux (FR)

- Financeurs couverts : ADEME (APR, thèses, programmes de recherche)
- Granularité : Projet, bénéficiaires, montants ; thèses financées 2005-2020
- Clé de rattachement labo : Nom / SIRET des bénéficiaires
- Couverture : 2014-2020 et depuis 2021 ; volume constaté : 
- Formats : JSON / CSV (Data Fair) ; licence : Licence Ouverte Etalab
- Endpoint : `GET https://data.ademe.fr/data-fair/api/v1/datasets/projets-de-recherche-ademe-vue-detaillee-depuis-2021/lines (idem -2014-2020, vues agrégées) ; thèses : .../theses-financees-par-l'ademe-de-2005-a-2020/ ; API Aides financières ADEME (3 dernières années)`
- Accès MCP : MCP data.gouv : search_dataservices / get_dataservice_info / get_dataservice_openapi_spec
- data.gouv.fr : Datasets 67597783fd21598e5b511399, 675989349d0cd0356d9ddcde, 67598ac6c351ac73e912dfc0, 675987a7ff0745bac41bc278 ; dataservices 69fc236fcbbe997cf57bb740, 69fc23dd4f637d4e3a69fcf9, 69fc2455ffa6ec5ff4b2991f, 69fc24ce1c23da513f1e434a, 6a4397c1f2754ed1a8490103 ; autre portail : data.ademe.fr
- Statut : Testé le 07/12/2026 ; priorité 2
- Remarques : Jeu « Programmes d'État : projets financés par l'ADEME » (France 2030 opéré par l'ADEME, 2 645 lignes) ajouté par D-18 (14/12/2026), relevé par le projet hackathon-assemble-nationnal-dataset (https://github.com/waxland/hackathon-assemble-nationnal-dataset/tree/main/scripts).
- Liens :
  - <https://data.ademe.fr>
  - <https://data.ademe.fr/data-fair/api/v1/datasets/projets-de-recherche-ademe-vue-detaillee-depuis-2021/lines>
  - <https://data.ademe.fr/data-fair/api/v1/datasets/projets-de-recherche-ademe-vue-agregee-depuis-2021>
  - <https://data.ademe.fr/data-fair/api/v1/datasets/programmes-detat-projets-finances-par-lademe/lines>
  - <https://www.data.gouv.fr/datasets/67597783fd21598e5b511399/>
  - <https://www.data.gouv.fr/datasets/675989349d0cd0356d9ddcde/>
  - <https://www.data.gouv.fr/datasets/67598ac6c351ac73e912dfc0/>
  - <https://www.data.gouv.fr/datasets/675987a7ff0745bac41bc278/>
  - <https://www.data.gouv.fr/dataservices/69fc236fcbbe997cf57bb740/>
  - <https://www.data.gouv.fr/dataservices/69fc23dd4f637d4e3a69fcf9/>
  - <https://www.data.gouv.fr/dataservices/69fc2455ffa6ec5ff4b2991f/>
  - <https://www.data.gouv.fr/dataservices/69fc24ce1c23da513f1e434a/>
  - <https://www.data.gouv.fr/dataservices/6a4397c1f2754ed1a8490103/>

### S17

**Concours d'innovation i-Lab, i-Nov, i-PhD** (MESRE / Bpifrance (opérateur)) : B. Opérateurs et financeurs nationaux (FR)

- Financeurs couverts : i-Lab (création d'entreprises deeptech), i-Nov (France 2030), i-PhD
- Granularité : Lauréat, projet, montant, établissement d'origine
- Clé de rattachement labo : Établissement / labo d'origine (texte)
- Couverture : Depuis 1999 (i-Lab) ; volume constaté : i-Lab 3 992 ; i-Nov 753 ; i-PhD 274
- Formats : CSV, JSON ; licence : Licence Ouverte Etalab
- Endpoint : `https://data.enseignementsup-recherche.gouv.fr/api/explore/v2.1/catalog/datasets/fr-esr-laureats-concours-national-i-lab/records ; idem fr-esr-laureats-concours-i-nov et fr-esr-laureats-concours-i-phd`
- Accès MCP : MCP data.gouv : search_datasets / list_dataset_resources / query_resource_data
- data.gouv.fr : i-Nov 686bade5bf26c9a85acf7a77 ; i-PhD 610219d02cc8bb8ce8042cfd ; autre portail : ODS : fr-esr-laureats-concours-national-i-lab, fr-esr-laureats-concours-i-nov, fr-esr-laureats-concours-i-phd
- Statut : Testé le 07/12/2026 ; priorité 2
- Remarques : Volet valorisation / transfert.
- Liens :
  - <https://data.enseignementsup-recherche.gouv.fr>
  - <https://data.enseignementsup-recherche.gouv.fr/api/explore/v2.1/catalog/datasets/fr-esr-laureats-concours-national-i-lab/records>
  - <https://www.data.gouv.fr/datasets/686bade5bf26c9a85acf7a77/>
  - <https://www.data.gouv.fr/datasets/610219d02cc8bb8ce8042cfd/>
  - <https://data.enseignementsup-recherche.gouv.fr/explore/dataset/fr-esr-laureats-concours-i-nov/>
  - <https://data.enseignementsup-recherche.gouv.fr/explore/dataset/fr-esr-laureats-concours-i-phd/>
  - <https://data.enseignementsup-recherche.gouv.fr/explore/dataset/fr-esr-laureats-concours-national-i-lab/>

### S19

**France 2030 : cartographie des lauréats** (SGPI / Gouvernement) : B. Opérateurs et financeurs nationaux (FR)

- Financeurs couverts : Tous opérateurs France 2030 (ANR, Bpifrance, ADEME, CDC, BPI...)
- Granularité : Lauréat, projet, objectif / levier, catégorie, commune
- Clé de rattachement labo : Nom du lauréat et commune (pas d'identifiant exposé)
- Couverture : Depuis 2021 ; volume constaté : 12 895 lauréats affichés
- Formats : HTML paginé ; licence : Site public
- Endpoint : `Captures de l'annuaire des lauréats sur la Wayback Machine (https://web.archive.org/web/*/https://www.info.gouv.fr/grand-dossier/france-2030/laureats*), pages datées et figées ; pas d'export ouvert sur le site`
- Accès MCP : Aucun MCP
- data.gouv.fr : n/a ; autre portail : Jeux partiels CDC : 636c418c159330f20df64c85 (Démonstrateurs ville durable)
- Statut : Documenté (web), non testé ; priorité 2
- Remarques : Passée au lot 3 par D-18 (14/12/2026) : lecture des captures de la Wayback Machine, choix délibéré du porteur d'une source archivée et datée (et non contournement d'un blocage réseau). Collecte déjà réalisée par le projet hackathon-assemble-nationnal-dataset (https://github.com/waxland/hackathon-assemble-nationnal-dataset/tree/main/scripts). Hors périmètre, faute d'être des projets de recherche : démonstrateurs ville durable (CDC) et sites clés en main (DGE, ANCT). Comble en partie le financeur SGPI / France 2030, sans identifiant (M1.3).
- Liens :
  - <https://www.info.gouv.fr/grand-dossier/france-2030/laureats>
  - <https://www.info.gouv.fr/grand-dossier/france-2030/laureats?page=N>
  - <https://web.archive.org/web/*/https://www.info.gouv.fr/grand-dossier/france-2030/laureats*>

### S32

**PCRI (MESRE) : synthèses des projets évalués et lauréats (Horizon Europe, ERC, MSCA)** (MESRE (DOAD)) : C. Union européenne

- Financeurs couverts : Horizon Europe, ERC, MSCA
- Granularité : Projets évalués ET lauréats (taux de succès)
- Clé de rattachement labo : Identifiants FR
- Couverture : Depuis 2014 / 2002 ; volume constaté : Horizon Europe 847 623 ; ERC 125 816 ; MSCA 584 094
- Formats : CSV, JSON ; licence : Licence Ouverte Etalab
- Endpoint : `https://data.enseignementsup-recherche.gouv.fr/api/explore/v2.1/catalog/datasets/fr-esr-all-projects-synthese/records ; fr-esr-erc-projects-synthese ; fr-esr-msca-projects-synthese`
- Accès MCP : MCP data.gouv : search_datasets / list_dataset_resources / query_resource_data
- data.gouv.fr : 654af9cc77d90b4226ea1a02 ; 65e68ad372d996e6187ba548 ; 654af9ccfc4ebd1ddeea1a01 ; autre portail : ODS : voir endpoint
- Statut : Testé le 07/12/2026 ; priorité 2
- Remarques : Seule source ouverte sur les candidatures non retenues (taux de succès des labos).
- Liens :
  - <https://data.enseignementsup-recherche.gouv.fr/api/explore/v2.1/catalog/datasets/fr-esr-all-projects-synthese/records>
  - <https://www.data.gouv.fr/datasets/horizon-europe-synthese-des-projets-evalues-et-laureats>
  - <https://www.data.gouv.fr/datasets/654af9cc77d90b4226ea1a02/>
  - <https://www.data.gouv.fr/datasets/65e68ad372d996e6187ba548/>
  - <https://www.data.gouv.fr/datasets/654af9ccfc4ebd1ddeea1a01/>
  - <https://data.enseignementsup-recherche.gouv.fr/explore/dataset/fr-esr-all-projects-synthese/>
  - <https://data.enseignementsup-recherche.gouv.fr/explore/dataset/fr-esr-erc-projects-synthese/>
  - <https://data.enseignementsup-recherche.gouv.fr/explore/dataset/fr-esr-msca-projects-synthese/>

### S36

**Fonds européens gérés par la Région Île-de-France : liste des opérations** (Région Île-de-France) : C. Union européenne

- Financeurs couverts : FEDER / FSE+ Île-de-France
- Granularité : Opération, bénéficiaire, montant
- Clé de rattachement labo : Nom / SIRET du bénéficiaire
- Couverture : 2014-2020 et 2021-2027 ; volume constaté : 1 121 et 207 opérations
- Formats : CSV, JSON ; licence : Licence Ouverte Etalab
- Endpoint : `https://data.iledefrance.fr/api/explore/v2.1/catalog/datasets/gestion-des-fonds-europeens-en-ile-de-france-liste-des-operations-2021-2027/records (idem gestion-des-fonds-europeens-liste-des-operations)`
- Accès MCP : Aucun MCP (portail ODS régional) ; moissonné sur data.gouv
- data.gouv.fr : n/a ; autre portail : data.iledefrance.fr : gestion-des-fonds-europeens-en-ile-de-france-liste-des-operations-2021-2027, gestion-des-fonds-europeens-liste-des-operations
- Statut : Testé le 07/12/2026 ; priorité 2
- Liens :
  - <https://data.iledefrance.fr>
  - <https://data.iledefrance.fr/api/explore/v2.1/catalog/datasets/gestion-des-fonds-europeens-en-ile-de-france-liste-des-operations-2021-2027/records>
  - <https://data.iledefrance.fr/explore/dataset/gestion-des-fonds-europeens-en-ile-de-france-liste-des-operations-2021-2027/>

### S40

**SESAME : équipements et plateformes scientifiques** (Région Île-de-France) : D. Région Île-de-France et territoires

- Financeurs couverts : SESAME (et SESAME Filières France 2030 régionalisé)
- Granularité : Subvention par projet d'équipement
- Clé de rattachement labo : Établissement / labo porteur
- Couverture : Jusqu'en 2020 (jeu publié) ; volume constaté : 140
- Formats : CSV, JSON ; licence : Licence Ouverte Etalab
- Endpoint : `https://data.iledefrance.fr/api/explore/v2.1/catalog/datasets/subventions-equipements-et-plateformes-scientifiques-et-technologiques-sesame/records`
- Accès MCP : MCP data.gouv
- data.gouv.fr : 5ee8440a87f1b51776179ef2 ; autre portail : data.iledefrance.fr : subventions-equipements-et-plateformes-scientifiques-et-technologiques-sesame
- Statut : Testé le 07/12/2026 ; priorité 2
- Remarques : Millésimes récents à rechercher dans les délibérations.
- Liens :
  - <https://data.iledefrance.fr/api/explore/v2.1/catalog/datasets/subventions-equipements-et-plateformes-scientifiques-et-technologiques-sesame/records>
  - <https://www.data.gouv.fr/datasets/subventions-equipements-et-plateformes-scientifiques-et-technologiques-sesame>
  - <https://www.data.gouv.fr/datasets/5ee8440a87f1b51776179ef2/>
  - <https://data.iledefrance.fr/explore/dataset/subventions-equipements-et-plateformes-scientifiques-et-technologiques-sesame/>

### S51

**Crossref Open Funder Registry** (Crossref) : F. Référentiels pour le rattachement aux laboratoires

- Financeurs couverts : Sans objet
- Granularité : Financeurs et hiérarchie
- Clé de rattachement labo : Funder ID
- Couverture : Courant ; volume constaté : 
- Formats : JSON ; licence : CC0
- Endpoint : `GET https://api.crossref.org/funders?query=...`
- Accès MCP : Aucun MCP
- data.gouv.fr : n/a ; autre portail : n/a
- Statut : Testé le 07/12/2026 ; priorité 2
- Remarques : Voir onglet Financeurs.
- Liens :
  - <https://api.crossref.org/funders?query=>
  - <https://www.crossref.org/services/funder-registry/>

### S52

**AuréHAL : référentiel des structures HAL** (CCSD) : F. Référentiels pour le rattachement aux laboratoires

- Financeurs couverts : Sans objet
- Granularité : Structures HAL (labos, équipes)
- Clé de rattachement labo : structId HAL
- Couverture : Courant ; volume constaté : 
- Formats : JSON ; licence : Licence Ouverte
- Endpoint : `GET https://api.archives-ouvertes.fr/ref/structure/?q=...`
- Accès MCP : Aucun MCP
- data.gouv.fr : n/a ; autre portail : n/a
- Statut : Documenté (web), non testé ; priorité 2
- Liens :
  - <https://api.archives-ouvertes.fr/ref/structure/?q=>
  - <https://aurehal.archives-ouvertes.fr>

### S59

**ANR : jeux France 2030 complémentaires (projets IA, indicateurs de cofinancement)** (ANR) : B. Opérateurs et financeurs nationaux (FR)

- Financeurs couverts : ANR pour l'État (France 2030)
- Granularité : Projet (projets IA) ; indicateurs agrégés (cofinancements)
- Clé de rattachement labo : Code de décision ANR (projets IA)
- Couverture : Depuis 2021 ; volume constaté : 
- Formats : JSON (API Opendatasoft) ; licence : Licence Ouverte Etalab (à vérifier à l'ingestion)
- Endpoint : `GET https://dataanr.opendatasoft.com/api/explore/v2.1/catalog/datasets/projetsia/records ; idem public-france2030-indicateurs-cofinancements`
- Accès MCP : Aucun MCP
- data.gouv.fr : n/a ; autre portail : dataanr.opendatasoft.com
- Statut : Documenté (relevé du porteur), non testé ; priorité 3
- Remarques : Complément de S10 pour contrôle croisé, ajouté par D-18 (14/12/2026) ; relevé par le projet hackathon-assemble-nationnal-dataset (https://github.com/waxland/hackathon-assemble-nationnal-dataset/tree/main/scripts).
- Liens :
  - <https://dataanr.opendatasoft.com/api/explore/v2.1/catalog/datasets/projetsia/records>
  - <https://dataanr.opendatasoft.com/api/explore/v2.1/catalog/datasets/public-france2030-indicateurs-cofinancements/records>


## Hors périmètre (parking lot)

### S02

**Export des financements exposés dans scanR** (MESRE) : A. Agrégateurs multi-financeurs

- Financeurs couverts : Mêmes financeurs que scanR (export à plat)
- Granularité : Une ligne par projet x participant
- Clé de rattachement labo : Identifiants de structure scanR / RNSR
- Couverture : Selon financeur ; volume constaté : 155 520 enregistrements (métadonnée ODS)
- Formats : CSV, JSON, XLSX ; licence : Licence Ouverte Etalab
- Endpoint : `https://data.enseignementsup-recherche.gouv.fr/api/explore/v2.1/catalog/datasets/export-des-financements-exposes-dans-scanr/records ; export : .../exports/csv?use_labels=true`
- Accès MCP : MCP data.gouv : search_datasets / list_dataset_resources / query_resource_data
- data.gouv.fr : 5f9a3048133ed01b04f0cf18 (slug export-des-financements-exposes-dans-scanr) ; autre portail : ODS : export-des-financements-exposes-dans-scanr
- Statut : Testé le 07/12/2026 ; priorité 2
- Remarques : Date de modification affichée 2020-09-01 : vérifier la fraîcheur avant usage, préférer l'API scanR pour le courant.
- Liens :
  - <https://data.enseignementsup-recherche.gouv.fr/api/explore/v2.1/catalog/datasets/export-des-financements-exposes-dans-scanr/records>
  - <https://www.data.gouv.fr/datasets/export-des-financements-exposes-dans-scanr>
  - <https://www.data.gouv.fr/datasets/5f9a3048133ed01b04f0cf18/>
  - <https://data.enseignementsup-recherche.gouv.fr/explore/dataset/export-des-financements-exposes-dans-scanr/>

### S07

**ORCID : section 'fundings' des profils** (ORCID) : A. Agrégateurs multi-financeurs

- Financeurs couverts : Tous financeurs déclarés par les chercheurs
- Granularité : Financement déclaratif par chercheur (titre, financeur, identifiant de grant)
- Clé de rattachement labo : ORCID du chercheur, à relier au labo via HAL / RNSR
- Couverture : Variable ; volume constaté : 
- Formats : JSON, XML ; licence : CC0 (données publiques)
- Endpoint : `GET https://pub.orcid.org/v3.0/{orcid}/fundings (header Accept: application/json)`
- Accès MCP : Aucun MCP
- data.gouv.fr : n/a ; autre portail : n/a
- Statut : Documenté (web), non testé ; priorité 3
- Remarques : Déclaratif et incomplet ; utile pour enrichir des profils déjà identifiés.
- Liens :
  - <https://info.orcid.org/documentation/api-tutorials/>
  - <https://pub.orcid.org/v3.0/{orcid}/fundings>

### S08

**Dimensions (Digital Science) : Grants** (Digital Science) : A. Agrégateurs multi-financeurs

- Financeurs couverts : Très large couverture internationale des grants
- Granularité : Projet, montant, investigateurs, affiliations GRID/ROR
- Clé de rattachement labo : ROR / GRID
- Couverture : Large ; volume constaté : 
- Formats : JSON (DSL) ; licence : Propriétaire : hors périmètre open data
- Endpoint : `API DSL sur abonnement (accès gratuit limité pour la recherche scientométrique sur demande)`
- Accès MCP : Aucun MCP
- data.gouv.fr : n/a ; autre portail : n/a
- Statut : À vérifier ; priorité 3
- Remarques : Cité pour exhaustivité et comparaison ; non retenu pour une analyse 100 % ouverte.
- Liens :
  - <https://www.dimensions.ai>

### S11

**Appels à projets ANR : projets retenus et participants identifiés (version MESR)** (MESRE) : B. Opérateurs et financeurs nationaux (FR)

- Financeurs couverts : ANR
- Granularité : Projet x participant avec identification de la structure
- Clé de rattachement labo : Identifiants RNSR / GRID déjà résolus
- Couverture : Historique (MAJ 2016) ; volume constaté : 13 450 enregistrements
- Formats : CSV, JSON ; licence : Licence Ouverte Etalab
- Endpoint : `https://data.enseignementsup-recherche.gouv.fr/api/explore/v2.1/catalog/datasets/fr-esr-aap-anr-projets-retenus-participants-identifies/records`
- Accès MCP : MCP data.gouv : search_datasets / list_dataset_resources / query_resource_data
- data.gouv.fr : 577cc4e3c751df47c09901a0 et 586dae6ca3a7290df5f4be80 ; autre portail : ODS : fr-esr-aap-anr-projets-retenus-participants-identifies
- Statut : Testé le 07/12/2026 ; priorité 3
- Remarques : Figé ; utile comme table d'apprentissage pour l'appariement partenaires ANR vers RNSR.
- Liens :
  - <https://data.enseignementsup-recherche.gouv.fr/api/explore/v2.1/catalog/datasets/fr-esr-aap-anr-projets-retenus-participants-identifies/records>
  - <https://www.data.gouv.fr/datasets/appels-a-projets-anr-projets-retenus-et-participants-identifies>
  - <https://www.data.gouv.fr/datasets/577cc4e3c751df47c09901a0/>
  - <https://www.data.gouv.fr/datasets/586dae6ca3a7290df5f4be80/>
  - <https://data.enseignementsup-recherche.gouv.fr/explore/dataset/fr-esr-aap-anr-projets-retenus-participants-identifies/>

### S12

**Fiches projets anr.fr et DOI de projets ANR** (ANR) : B. Opérateurs et financeurs nationaux (FR)

- Financeurs couverts : ANR
- Granularité : Page projet (résumé, partenaires, montant)
- Clé de rattachement labo : Code ANR
- Couverture : Depuis 2005 ; volume constaté : 
- Formats : HTML ; DOI Crossref ; licence : Site public
- Endpoint : `https://anr.fr/Projet-{CODE} (appels génériques) ; https://anr.fr/ProjetIA-{CODE sans ANR-} (PIA / France 2030, ex. https://anr.fr/ProjetIA-22-PETQ-0006) ; DOI https://doi.org/10.67599/{code-en-minuscules}`
- Accès MCP : Aucun MCP
- data.gouv.fr : n/a ; autre portail : n/a
- Statut : Testé le 07/12/2026 ; priorité 3
- Remarques : Landing page renseignée dans OpenAlex (landing_page_url).
- Liens :
  - <https://anr.fr>
  - <https://anr.fr/Projet-{CODE}>
  - <https://anr.fr/ProjetIA-22-PETQ-0006>
  - <https://doi.org/10.67599/{code-en-minuscules}>

### S18

**Bpifrance : aides à l'innovation (données détaillées)** (Bpifrance) : B. Opérateurs et financeurs nationaux (FR)

- Financeurs couverts : Aides à l'innovation, avances remboursables, subventions, PIA / France 2030 opérés par Bpifrance (PSPC, i-Démo, Innovation Alliance...)
- Granularité : Aide par bénéficiaire
- Clé de rattachement labo : SIREN
- Couverture : 2000-2024 ; volume constaté : 
- Formats : Fichiers CASD ; licence : Accès restreint (CASD)
- Endpoint : `Pas d'API ouverte : accès sur projet de recherche via le CASD (source 'INO : Innovation'). Traces ouvertes partielles : scanR 'PIA hors ANR' (ex. BPI-INNOVATION-ALLIANCE-UNIVERSITÉ-PARIS-SACLAY), OpenAlex funder F4320316512`
- Accès MCP : Indirect : MCP OpenAlex (funder Bpifrance) ; scanR via API
- data.gouv.fr : n/a ; autre portail : CASD : source INO
- Statut : Documenté (web), non testé ; priorité 2
- Remarques : Pas de jeu de données projet par projet en open data identifié sur data.gouv (seuls rapports Cour des comptes). Recueil des AAP France 2030 de Bpifrance (PDF) : document descriptif pour les dispositifs Bpifrance, sans montants tabulaires (D-18, 14/12/2026).
- Liens :
  - <https://www.casd.eu/en/source/innovation/>
  - <https://www.bpifrance.fr/sites/default/files/inline-files/Recueil%20AAP%20France%202030%20Bpifrance.pdf>

### S20

**Fonds national pour la science ouverte et CollEx-Persée : projets retenus** (MESRE / GIS CollEx-Persée) : B. Opérateurs et financeurs nationaux (FR)

- Financeurs couverts : FNSO, CollEx-Persée
- Granularité : Projets et participants
- Clé de rattachement labo : Structures identifiées
- Couverture : 2019-2023 ; volume constaté : FNSO 82 ; CollEx 44
- Formats : CSV, JSON ; licence : Licence Ouverte Etalab
- Endpoint : `https://data.enseignementsup-recherche.gouv.fr/api/explore/v2.1/catalog/datasets/fr-esr-projets-aap-fonds-national-pour-la-science-ouverte/records ; https://data.enseignementsup-recherche.gouv.fr/api/explore/v2.1/catalog/datasets/fr-esr-projets-aap-collex-persee/records`
- Accès MCP : MCP data.gouv : search_datasets / list_dataset_resources / query_resource_data
- data.gouv.fr : n/a ; autre portail : ODS : fr-esr-projets-aap-fonds-national-pour-la-science-ouverte, fr-esr-projets-aap-collex-persee
- Statut : Testé le 07/12/2026 ; priorité 3
- Liens :
  - <https://data.enseignementsup-recherche.gouv.fr>
  - <https://data.enseignementsup-recherche.gouv.fr/api/explore/v2.1/catalog/datasets/fr-esr-projets-aap-collex-persee/records>
  - <https://data.enseignementsup-recherche.gouv.fr/api/explore/v2.1/catalog/datasets/fr-esr-projets-aap-fonds-national-pour-la-science-ouverte/records>
  - <https://data.enseignementsup-recherche.gouv.fr/explore/dataset/fr-esr-projets-aap-collex-persee/>
  - <https://data.enseignementsup-recherche.gouv.fr/explore/dataset/fr-esr-projets-aap-fonds-national-pour-la-science-ouverte/>

### S21

**Financements publics de projets de recherche COVID-19** (MESRE (DOAD)) : B. Opérateurs et financeurs nationaux (FR)

- Financeurs couverts : ANR Flash, REACTing, MESRI, Régions...
- Granularité : Projet financé
- Clé de rattachement labo : Structure
- Couverture : 2020 ; volume constaté : 247
- Formats : CSV, JSON ; licence : Licence Ouverte Etalab
- Endpoint : `https://data.enseignementsup-recherche.gouv.fr/api/explore/v2.1/catalog/datasets/fr-esr-covid-financement-recherche/records`
- Accès MCP : MCP data.gouv : search_datasets / list_dataset_resources / query_resource_data
- data.gouv.fr : n/a ; autre portail : ODS : fr-esr-covid-financement-recherche
- Statut : Testé le 07/12/2026 ; priorité 3
- Liens :
  - <https://data.enseignementsup-recherche.gouv.fr>
  - <https://data.enseignementsup-recherche.gouv.fr/api/explore/v2.1/catalog/datasets/fr-esr-covid-financement-recherche/records>
  - <https://data.enseignementsup-recherche.gouv.fr/explore/dataset/fr-esr-covid-financement-recherche/>

### S22

**Pôles de compétitivité et FUI** (Ministère de l'Économie (DGE)) : B. Opérateurs et financeurs nationaux (FR)

- Financeurs couverts : FUI, projets R&D labellisés par pôles
- Granularité : Agrégé par pôle (nombre de projets, financements État et collectivités)
- Clé de rattachement labo : Pôle (pas de lien labo)
- Couverture : 2006-2018 ; volume constaté : 
- Formats : CSV / XLSX ; licence : Licence Ouverte Etalab
- Endpoint : `Fichiers statiques`
- Accès MCP : MCP data.gouv : search_datasets / list_dataset_resources / query_resource_data
- data.gouv.fr : 53699cffa3a729239d205b08 ; 5bb61a378b4c4118b11dd650 ; autre portail : n/a
- Statut : Testé le 07/12/2026 ; priorité 3
- Remarques : Contexte uniquement (non nominatif).
- Liens :
  - <https://www.data.gouv.fr/datasets/poles-de-competitivite-nombre-de-projets-deposes-et-retenus-au-fonds-unique-interministeriel-fui-et-leur-financement-par-letat-et-les-collectivites-locales-2006-2018>
  - <https://www.data.gouv.fr/datasets/53699cffa3a729239d205b08/>
  - <https://www.data.gouv.fr/datasets/5bb61a378b4c4118b11dd650/>

### S23

**Start-ups liées à l'ESR** (MESRE) : B. Opérateurs et financeurs nationaux (FR)

- Financeurs couverts : Valorisation (SATT, incubateurs, i-Lab)
- Granularité : Start-up, établissement / labo d'origine
- Clé de rattachement labo : Structure d'origine
- Couverture : Courant ; volume constaté : 4 680
- Formats : CSV, JSON ; licence : Licence Ouverte Etalab
- Endpoint : `https://data.enseignementsup-recherche.gouv.fr/api/explore/v2.1/catalog/datasets/fr-esr-startup-esr-france/records`
- Accès MCP : MCP data.gouv : search_datasets / list_dataset_resources / query_resource_data
- data.gouv.fr : n/a ; autre portail : ODS : fr-esr-startup-esr-france
- Statut : Testé le 07/12/2026 ; priorité 3
- Remarques : Complément valorisation.
- Liens :
  - <https://data.enseignementsup-recherche.gouv.fr>
  - <https://data.enseignementsup-recherche.gouv.fr/api/explore/v2.1/catalog/datasets/fr-esr-startup-esr-france/records>
  - <https://data.enseignementsup-recherche.gouv.fr/explore/dataset/fr-esr-startup-esr-france/>

### S24

**Crédit d'impôt recherche / innovation / collaboration : organismes agréés** (MESRE) : B. Opérateurs et financeurs nationaux (FR)

- Financeurs couverts : CIR, CII, CICo (agréments, pas de montants)
- Granularité : Organisme agréé
- Clé de rattachement labo : Nom / SIREN ; CICo : organismes publics (dont labos)
- Couverture : Courant ; volume constaté : CIR 31 092 ; CII 5 031 ; CICo 417
- Formats : CSV, JSON ; licence : Licence Ouverte Etalab
- Endpoint : `https://data.enseignementsup-recherche.gouv.fr/api/explore/v2.1/catalog/datasets/organismes-experts-bureaux-2-style-stylistes-agrees-credit-d-impot-recherche-cir/records ; idem organismes-prives-agrees-credit-dimpot-innovation-cii, fr-esr-cico-organismes-publics-agrees-ci-collaboration-de-recherche`
- Accès MCP : MCP data.gouv : search_datasets / list_dataset_resources / query_resource_data
- data.gouv.fr : n/a ; autre portail : ODS : voir endpoint
- Statut : Testé le 07/12/2026 ; priorité 3
- Remarques : Indicateur de relations contractuelles avec les entreprises, pas un financement de projet.
- Liens :
  - <https://data.enseignementsup-recherche.gouv.fr>
  - <https://data.enseignementsup-recherche.gouv.fr/api/explore/v2.1/catalog/datasets/organismes-experts-bureaux-2-style-stylistes-agrees-credit-d-impot-recherche-cir/records>
  - <https://data.enseignementsup-recherche.gouv.fr/explore/dataset/fr-esr-cico-organismes-publics-agrees-ci-collaboration-de-recherche/>
  - <https://data.enseignementsup-recherche.gouv.fr/explore/dataset/organismes-experts-bureaux-2-style-stylistes-agrees-credit-d-impot-recherche-cir/>
  - <https://data.enseignementsup-recherche.gouv.fr/explore/dataset/organismes-prives-agrees-credit-dimpot-innovation-cii/>

### S25

**Financeurs sans jeu de projets ouvert (AID, DGA, CNES, ANRT/CIFRE, IUF, fondations FRM, ARC, Ligue, AFM-Téléthon, Fondation de France, Cancéropôle IdF...)** (Divers) : B. Opérateurs et financeurs nationaux (FR)

- Financeurs couverts : Voir onglet Financeurs
- Granularité : Traces via remerciements des publications et quelques awards
- Clé de rattachement labo : Affiliations des publications (OpenAlex, HAL)
- Couverture : Variable ; volume constaté : Voir onglet Financeurs (awards_count OpenAlex)
- Formats : JSON ; licence : CC0
- Endpoint : `OpenAlex /awards et /works filtrés par funders.id ; HAL champ funding_s`
- Accès MCP : MCP OpenAlex : search_works(funder), group_works
- data.gouv.fr : n/a ; autre portail : n/a
- Statut : Testé le 07/12/2026 ; priorité 2
- Remarques : Seule voie ouverte pour ces financeurs ; à considérer comme estimation basse.
- Liens :
  - <https://openalex.org>

### S26

**Moyens consacrés à la R&D et budgets des collectivités (statistiques)** (MESRE (SIES)) : B. Opérateurs et financeurs nationaux (FR)

- Financeurs couverts : État, collectivités (CPER, pôles, international)
- Granularité : Agrégats statistiques
- Clé de rattachement labo : Aucune
- Couverture : Annuel ; volume constaté : 
- Formats : CSV, JSON ; licence : Licence Ouverte Etalab
- Endpoint : `https://data.enseignementsup-recherche.gouv.fr/api/explore/v2.1/catalog/datasets/fr-esr-budget-collectivites-recherche-technologie-enseignement-superieur-agregats/records ; fr-esr-rd-moyens-financiers-administrations-donnees-agregees ; fr-esr-operateurs-indicateurs-financiers`
- Accès MCP : MCP data.gouv : search_datasets / list_dataset_resources / query_resource_data
- data.gouv.fr : n/a ; autre portail : ODS : voir endpoint
- Statut : Testé le 07/12/2026 ; priorité 3
- Remarques : Cadrage macro uniquement.
- Liens :
  - <https://data.enseignementsup-recherche.gouv.fr>
  - <https://data.enseignementsup-recherche.gouv.fr/api/explore/v2.1/catalog/datasets/fr-esr-budget-collectivites-recherche-technologie-enseignement-superieur-agregats/records>
  - <https://data.enseignementsup-recherche.gouv.fr/explore/dataset/fr-esr-budget-collectivites-recherche-technologie-enseignement-superieur-agregats/>
  - <https://data.enseignementsup-recherche.gouv.fr/explore/dataset/fr-esr-operateurs-indicateurs-financiers/>
  - <https://data.enseignementsup-recherche.gouv.fr/explore/dataset/fr-esr-rd-moyens-financiers-administrations-donnees-agregees/>

### S33

**FP7 : contrats signés et participants identifiés (MESRE)** (MESRE) : C. Union européenne

- Financeurs couverts : FP7
- Granularité : Participation x projet
- Clé de rattachement labo : Structures identifiées
- Couverture : 2007-2013 ; volume constaté : 25 363 (participants identifiés)
- Formats : CSV, JSON ; licence : Licence Ouverte Etalab
- Endpoint : `https://data.enseignementsup-recherche.gouv.fr/api/explore/v2.1/catalog/datasets/fr-esr-aap-fp7-projets-retenus-participants-identifies/records ; fr-esr-7eme_pcrdt-contrats-signes-et-participations`
- Accès MCP : MCP data.gouv : search_datasets / list_dataset_resources / query_resource_data
- data.gouv.fr : n/a ; autre portail : ODS : voir endpoint
- Statut : Testé le 07/12/2026 ; priorité 3
- Remarques : Historique.
- Liens :
  - <https://data.enseignementsup-recherche.gouv.fr>
  - <https://data.enseignementsup-recherche.gouv.fr/api/explore/v2.1/catalog/datasets/fr-esr-aap-fp7-projets-retenus-participants-identifies/records>
  - <https://data.enseignementsup-recherche.gouv.fr/explore/dataset/fr-esr-7eme_pcrdt-contrats-signes-et-participations/>
  - <https://data.enseignementsup-recherche.gouv.fr/explore/dataset/fr-esr-aap-fp7-projets-retenus-participants-identifies/>

### S34

**EU Funding & Tenders Portal (SEDIA) : Search API** (Commission européenne) : C. Union européenne

- Financeurs couverts : Tous programmes en gestion directe (Horizon Europe, Digital Europe, EDF, LIFE, Erasmus+, CEF...)
- Granularité : Appels, topics, projets financés (vue portail)
- Clé de rattachement labo : PIC
- Couverture : Courant ; volume constaté : 
- Formats : JSON ; licence : Conditions du portail
- Endpoint : `POST https://api.tech.ec.europa.eu/search-api/prod/rest/search?apiKey=SEDIA&text=... (GET renvoie 405)`
- Accès MCP : Aucun MCP
- data.gouv.fr : n/a ; autre portail : n/a
- Statut : Testé le 07/12/2026 ; priorité 2
- Remarques : Utile pour les programmes UE hors CORDIS (EDF, Digital Europe, LIFE).
- Liens :
  - <https://api.tech.ec.europa.eu/search-api/prod/rest/search?apiKey=SEDIA&text=>
  - <https://ec.europa.eu/info/funding-tenders/opportunities/portal>

### S35

**Kohesio : projets de la politique de cohésion (FEDER, FSE+, FTJ)** (Commission (DG REGIO)) : C. Union européenne

- Financeurs couverts : FEDER / FSE+ (dont volets recherche-innovation des PO régionaux)
- Granularité : Projet, bénéficiaire, montant, localisation
- Clé de rattachement labo : Nom du bénéficiaire (Wikidata / identifiants nationaux partiels)
- Couverture : 2014-2020 et 2021-2027 ; volume constaté : ≈ 1,7 M projets UE
- Formats : CSV, JSON ; graphe Wikibase ; licence : CC-BY 4.0
- Endpoint : `Téléchargements https://kohesio.ec.europa.eu/en/data ; API et SPARQL Wikibase (URL exacte à confirmer)`
- Accès MCP : Aucun MCP
- data.gouv.fr : n/a ; autre portail : data.europa.eu : 557j-pmg8 (2014-2020 Kohesio projects)
- Statut : Documenté (web), non testé ; priorité 2
- Liens :
  - <https://kohesio.ec.europa.eu>
  - <https://kohesio.ec.europa.eu/en/data>
  - <https://data.europa.eu/data/datasets/557j-pmg8>

### S37

**Financial Transparency System (FTS)** (Commission (DG BUDG)) : C. Union européenne

- Financeurs couverts : Bénéficiaires de fonds UE en gestion directe (dont recherche)
- Granularité : Engagement annuel par bénéficiaire
- Clé de rattachement labo : Nom, pays, ville du bénéficiaire
- Couverture : Depuis 2007 ; volume constaté : 
- Formats : CSV / XLSX / XML ; licence : CC-BY 4.0
- Endpoint : `Téléchargements annuels (data.europa.eu : fts)`
- Accès MCP : Aucun MCP
- data.gouv.fr : n/a ; autre portail : data.europa.eu : fts
- Statut : Documenté (web), non testé ; priorité 3
- Remarques : Recoupement des montants.
- Liens :
  - <https://ec.europa.eu/budget/financial-transparency-system>
  - <https://data.europa.eu/data/datasets/fts>

### S38

**keep.eu (Interreg)** (Programme Interact) : C. Union européenne

- Financeurs couverts : Interreg (coopération territoriale)
- Granularité : Projet, partenaires
- Clé de rattachement labo : Nom du partenaire
- Couverture : Depuis 2000 ; volume constaté : 
- Formats : JSON ; licence : Inscription requise
- Endpoint : `https://keep.eu/api/ (authentification requise : 401 sans identifiants)`
- Accès MCP : Aucun MCP
- data.gouv.fr : n/a ; autre portail : n/a
- Statut : Testé le 07/12/2026 ; priorité 3
- Liens :
  - <https://keep.eu>
  - <https://keep.eu/api/>

### S41

**Délibérations du Conseil régional et de la commission permanente** (Région Île-de-France) : D. Région Île-de-France et territoires

- Financeurs couverts : Toutes subventions votées (DIM, SESAME, PAREIDF, Paris Region PhD, Innov'up...)
- Granularité : Texte des rapports et délibérations (annexes de bénéficiaires)
- Clé de rattachement labo : Texte libre
- Couverture : Courant ; volume constaté : 12 473
- Formats : JSON + PDF ; licence : Licence Ouverte Etalab
- Endpoint : `https://data.iledefrance.fr/api/explore/v2.1/catalog/datasets/rapports-et-deliberations-du-conseil-regional-ile-de-france-et-de-sa-commission-/records`
- Accès MCP : Aucun MCP
- data.gouv.fr : n/a ; autre portail : data.iledefrance.fr : rapports-et-deliberations-du-conseil-regional-ile-de-france-et-de-sa-commission-
- Statut : Testé le 07/12/2026 ; priorité 2
- Remarques : Seule trace ouverte des subventions récentes non publiées en tableau ; nécessite extraction de texte.
- Liens :
  - <https://data.iledefrance.fr>
  - <https://data.iledefrance.fr/api/explore/v2.1/catalog/datasets/rapports-et-deliberations-du-conseil-regional-ile-de-france-et-de-sa-commission-/records>
  - <https://data.iledefrance.fr/explore/dataset/rapports-et-deliberations-du-conseil-regional-ile-de-france-et-de-sa-commission-/>

### S42

**Thèses financées avec des entreprises franciliennes et Paris Region Fellowship** (Région Île-de-France) : D. Région Île-de-France et territoires

- Financeurs couverts : Allocations doctorales partenariales, Paris Region Fellowship (cofund MSCA)
- Granularité : Projet de thèse / fellow
- Clé de rattachement labo : Labo d'accueil (texte)
- Couverture : Jusqu'en 2020-2023 ; volume constaté : 30 ; 53
- Formats : CSV, JSON ; licence : Licence Ouverte Etalab
- Endpoint : `https://data.iledefrance.fr/api/explore/v2.1/catalog/datasets/projets-de-theses-finances-en-partenariat-avec-des-entreprises-franciliennes/records ; projet-europeen-paris-region-fellowship-programme`
- Accès MCP : MCP data.gouv
- data.gouv.fr : n/a ; autre portail : data.iledefrance.fr : voir endpoint
- Statut : Testé le 07/12/2026 ; priorité 3
- Liens :
  - <https://data.iledefrance.fr>
  - <https://data.iledefrance.fr/api/explore/v2.1/catalog/datasets/projets-de-theses-finances-en-partenariat-avec-des-entreprises-franciliennes/records>
  - <https://data.iledefrance.fr/explore/dataset/projets-de-theses-finances-en-partenariat-avec-des-entreprises-franciliennes/>

### S43

**Aides de la Région aux entreprises et Innov'up** (Région Île-de-France) : D. Région Île-de-France et territoires

- Financeurs couverts : Innov'up, Innov'up Leader PIA, PM'up...
- Granularité : Aide par entreprise
- Clé de rattachement labo : SIRET
- Couverture : Selon jeu ; volume constaté : 
- Formats : CSV, JSON ; licence : Licence Ouverte Etalab
- Endpoint : `https://data.iledefrance.fr/api/explore/v2.1/catalog/datasets/aides-financieres-attribuees-par-la-region-aux-entreprises/records`
- Accès MCP : MCP data.gouv
- data.gouv.fr : 605574ce66802712b571fa22 (Innov'up Leader PIA) ; autre portail : data.iledefrance.fr : aides-financieres-attribuees-par-la-region-aux-entreprises
- Statut : À vérifier ; priorité 3
- Remarques : Utile pour les start-ups issues des labos (croiser avec fr-esr-startup-esr-france).
- Liens :
  - <https://data.iledefrance.fr>
  - <https://data.iledefrance.fr/api/explore/v2.1/catalog/datasets/aides-financieres-attribuees-par-la-region-aux-entreprises/records>
  - <https://www.data.gouv.fr/datasets/605574ce66802712b571fa22/>
  - <https://data.iledefrance.fr/explore/dataset/aides-financieres-attribuees-par-la-region-aux-entreprises/>

### S44

**NIH RePORTER** (National Institutes of Health (US)) : E. Financeurs étrangers (co-financements des labos)

- Financeurs couverts : NIH et agences fédérales santé US
- Granularité : Projet, PI, organisation, montant
- Clé de rattachement labo : Nom de l'organisation (sous-contrats étrangers)
- Couverture : Depuis 1985 ; volume constaté : 
- Formats : JSON ; licence : Domaine public
- Endpoint : `POST https://api.reporter.nih.gov/v2/projects/search`
- Accès MCP : Indirect : Alien MCP (funder NIH)
- data.gouv.fr : n/a ; autre portail : n/a
- Statut : Testé le 07/12/2026 ; priorité 3
- Remarques : Faible occurrence attendue (sous-contrats).
- Liens :
  - <https://api.reporter.nih.gov>
  - <https://api.reporter.nih.gov/v2/projects/search>

### S45

**NSF Award Search API** (National Science Foundation (US)) : E. Financeurs étrangers (co-financements des labos)

- Financeurs couverts : NSF
- Granularité : Award
- Clé de rattachement labo : Organisation
- Couverture : Depuis 1959 ; volume constaté : 
- Formats : JSON / XML ; licence : Domaine public
- Endpoint : `GET https://api.nsf.gov/services/v1/awards.json?keyword=...`
- Accès MCP : Indirect : Alien MCP (funder NSF)
- data.gouv.fr : n/a ; autre portail : n/a
- Statut : Documenté (web), non testé ; priorité 3
- Liens :
  - <https://api.nsf.gov/services/v1/awards.json?keyword=>
  - <https://www.research.gov/common/webapi/awardapisearch-v1.htm>

### S46

**UKRI Gateway to Research** (UK Research and Innovation) : E. Financeurs étrangers (co-financements des labos)

- Financeurs couverts : UKRI (EPSRC, BBSRC, MRC...)
- Granularité : Projet, organisations partenaires (dont étrangères)
- Clé de rattachement labo : Nom de l'organisation partenaire
- Couverture : Depuis 2006 ; volume constaté : 
- Formats : JSON / XML ; licence : Open Government Licence
- Endpoint : `GET https://gtr.ukri.org/api/projects?q=... (schéma : https://gtr.ukri.org/api)`
- Accès MCP : Indirect : Alien MCP (funder UKRI)
- data.gouv.fr : n/a ; autre portail : n/a
- Statut : Testé le 07/12/2026 ; priorité 3
- Liens :
  - <https://gtr.ukri.org>
  - <https://gtr.ukri.org/api>
  - <https://gtr.ukri.org/api/projects?q=>

### S47

**Autres financeurs étrangers (SNSF, DFG, Wellcome, HFSP, Simons, Gates...)** (Divers) : E. Financeurs étrangers (co-financements des labos)

- Financeurs couverts : Voir OpenAIRE (SNSF, DFG, WT) et OpenAlex
- Granularité : Projet / award
- Clé de rattachement labo : Variable
- Couverture : Variable ; volume constaté : 
- Formats : JSON ; licence : Variable
- Endpoint : `OpenAIRE Graph v3 (fundingShortName=SNSF, DFG, WT...) ; OpenAlex /awards`
- Accès MCP : Alien MCP ; MCP OpenAlex
- data.gouv.fr : n/a ; autre portail : n/a
- Statut : Testé le 07/12/2026 ; priorité 3
- Liens :
  - <https://graph.openaire.eu>

### S54

**IdRef (ABES)** (ABES) : F. Référentiels pour le rattachement aux laboratoires

- Financeurs couverts : Sans objet
- Granularité : Autorités personnes et collectivités
- Clé de rattachement labo : PPN IdRef
- Couverture : Courant ; volume constaté : 
- Formats : JSON / XML ; licence : Licence Ouverte
- Endpoint : `https://www.idref.fr (services web)`
- Accès MCP : MCP data.gouv : get_dataservice_info
- data.gouv.fr : dataservice 672cf67b6a8456f417812b0d ; autre portail : n/a
- Statut : Documenté (web), non testé ; priorité 3
- Liens :
  - <https://www.idref.fr>
  - <https://www.data.gouv.fr/dataservices/672cf67b6a8456f417812b0d/>

### S55

**theses.fr (ABES) : thèses et contexte de financement** (ABES) : F. Référentiels pour le rattachement aux laboratoires

- Financeurs couverts : Contrats doctoraux, CIFRE, financements régionaux / ANR (selon déclaration)
- Granularité : Thèse, école doctorale, labo d'accueil
- Clé de rattachement labo : Labo / ED
- Couverture : Depuis 1985 ; volume constaté : 
- Formats : JSON ; licence : Licence Ouverte
- Endpoint : `https://theses.fr/api/v1/theses/recherche/?q=... (non joignable lors du test)`
- Accès MCP : Aucun MCP
- data.gouv.fr : n/a ; autre portail : n/a
- Statut : À vérifier ; priorité 3
- Remarques : Champ financement à confirmer dans le schéma de l'API.
- Liens :
  - <https://theses.fr>
  - <https://theses.fr/api/v1/theses/recherche/?q=>

### S62

**CRISalid : registre des organisations (crisalid-org-registry), méthode d'alias** (Consortium CRISalid (établissements de l'ESR)) : F. Référentiels pour le rattachement aux laboratoires

- Financeurs couverts : Aucun (méthode)
- Granularité : Organisation (registre ROR et UAI fusionné, champ aliases)
- Clé de rattachement labo : Aucune ; référence de méthode pour la table d'alias (D-26)
- Couverture :  ; volume constaté : 
- Formats : Code source (Python, SQL) ; licence : Voir le dépôt
- Endpoint : `Dépôt de code`
- Accès MCP : Aucun MCP
- data.gouv.fr : n/a ; autre portail : GitHub (organisation CRISalid-esr)
- Statut : Consulté le 15/12/2026 : méthode reprise (noms et alias ROR, noms courts UAI) ; aucune table d'alias publiée pour les noms des sources de financement ; priorité 3
- Remarques : Signalé par le porteur le 15/12/2026 (D-26). Seule la méthode est reprise dans pipeline/src/rpf/link/aliases.py ; aucune donnée n'est copiée.
- Liens :
  - <https://github.com/CRISalid-esr/crisalid-org-registry>
  - <https://github.com/orgs/CRISalid-esr/repositories?type=all>

### S64

**CRISalid : crisalid-taxi, classement par plongements dans la taxonomie OpenAlex (méthode)** (Consortium CRISalid (établissements de l'ESR)) : F. Référentiels pour le rattachement aux laboratoires

- Financeurs couverts : Aucun (méthode)
- Granularité : Méthode : texte de chaque concept (nom, description, mots-clés pour les thèmes, hiérarchie des parents), plongements normalisés, similarité cosinus, seuil (0,53 par défaut avec bge-m3)
- Clé de rattachement labo : Aucune ; référence de méthode pour les thèmes des projets (D-32)
- Couverture :  ; volume constaté : 
- Formats : Code source (Python) ; licence : Aucune licence indiquée sur la page du dépôt (vérifié le 16/12/2026)
- Endpoint : `Dépôt de code`
- Accès MCP : Aucun MCP
- data.gouv.fr : n/a ; autre portail : GitHub (organisation CRISalid-esr)
- Statut : Documentation consultée le 16/12/2026 (docs/configuration.md, docs/pipeline.md) ; seule la méthode est reprise, aucun code n'est copié ; priorité 3
- Remarques : Signalé par le porteur le 15/12/2026 (D-32). Adaptation : modèle local multilingual-e5-small (S65) au lieu de bge-m3 servi par une API, seuil recalibré pour ce modèle.
- Liens :
  - <https://github.com/CRISalid-esr/crisalid-taxi>
  - <https://github.com/CRISalid-esr/crisalid-taxi/blob/main/docs/configuration.md>
  - <https://github.com/CRISalid-esr/crisalid-taxi/blob/main/docs/pipeline.md>

### S65

**Modèle de plongements intfloat/multilingual-e5-small (Hugging Face)** (Microsoft (Wang et al., E5)) : F. Référentiels pour le rattachement aux laboratoires

- Financeurs couverts : Aucun (outil)
- Granularité : Modèle de plongements multilingue (français et anglais), 384 dimensions, exécuté localement dans GitHub Actions
- Clé de rattachement labo : Aucune ; outil des thèmes des projets (D-32)
- Couverture :  ; volume constaté : 
- Formats : Poids du modèle (safetensors) ; licence : MIT
- Endpoint : `Téléchargé par sentence-transformers depuis https://huggingface.co/intfloat/multilingual-e5-small`
- Accès MCP : Aucun MCP
- data.gouv.fr : n/a ; autre portail : Hugging Face
- Statut : Choisi par le porteur le 16/12/2026 (D-32) ; Hugging Face inaccessible depuis la session de l'agent, accessible depuis GitHub Actions ; priorité 2
- Remarques : Préfixes du modèle : « query: » pour le texte des projets, « passage: » pour le texte des thèmes. Le modèle bge-m3 de CRISalid viendra dans un second temps (D-32).
- Liens :
  - <https://huggingface.co/intfloat/multilingual-e5-small>

### S66

**ILaaS : modèles de langage servis par la fédération de l'ESR (accès API Aristote)** (Fédération ILaaS (Inférence LLM as a Service), plateforme Aristote de CentraleSupélec) : F. Référentiels pour le rattachement aux laboratoires

- Financeurs couverts : Aucun (outil)
- Granularité : API compatible OpenAI (/v1/chat/completions, /v1/models), modèles ouverts sur serveurs souverains de l'ESR ; clé personnelle du porteur
- Clé de rattachement labo : Aucune ; assistant de l'application et traduction des libellés de thèmes (D-34)
- Couverture :  ; volume constaté : 
- Formats : JSON (API) ; licence : Service réservé à l'Université Paris-Saclay, à ses composantes et établissements-composantes ; données non utilisées pour réentraîner les modèles (page d'accès Aristote)
- Endpoint : `https://llm.aristote.education/v1`
- Accès MCP : Aucun MCP
- data.gouv.fr : n/a ; autre portail : ilaas.fr
- Statut : Point d'accès joignable depuis la session de l'agent le 16/12/2026 (réponse 401 sans clé, attendue) ; priorité 2
- Remarques : Choisi par le porteur le 16/12/2026 (D-34). Accès API hors usages intensifs : usage limité à un utilisateur, plafond de questions par jour. Modèles ouverts par la clé le 16/12/2026 (rpf llm modeles, run 49781672233) : bge-m3, bge-reranker-v2-m3, gemma-4-31b, llama-3.1-8b, mistral-medium-latest, mistral-small-4-119b, qwen-3.8-27b. Assistant : mistral-small-4-119b ; traduction : mistral-medium-latest. Clé en secret ILAAS_API_KEY (Vercel, GitHub), jamais dans le dépôt.
- Liens :
  - <https://aristote.education/llm-access/>
  - <https://www.ilaas.fr>
  - <https://aristote.pages.centralesupelec.fr/aristote-user-docs/>

