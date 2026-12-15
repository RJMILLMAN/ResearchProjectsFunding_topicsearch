# todo-list.md

Feuille de route **défensive** : elle sert autant à dire ce qu'on ne fait pas qu'à suivre ce qu'on fait.
Dernière révision : 15/12/2026 (journal [0019](journal/0019_2026-12-15_ingestion-par-github-actions-secrets-et-archives-b.md)). Point d'entrée d'une nouvelle session : [`handoff.md`](handoff.md).

---

## 0. Règles anti-dérive (à relire avant chaque session de travail)

1. **Un seul jalon actif à la fois.** On ne commence pas le jalon M(n+1) tant que la *Definition of Done* de M(n) n'est pas cochée, sauf décision consignée dans le journal.
2. **Toute idée nouvelle va d'abord au [Parking lot](#5-parking-lot-hors-périmètre-tant-quune-décision-ne-les-promeut-pas).** Elle n'en sort que par une décision `D-xx` datée dans [`journal.md`](journal.md), avec ce qu'on retire ou décale en échange.
3. **Aucune source hors lots.** Ajouter une source = modifier [`config/sources.yaml`](config/sources.yaml) (champ `lot`) + régénérer [`docs/sources.md`](docs/sources.md) + décision journalisée.
4. **Budget nul.** Aucune dépendance payante (API LLM, SaaS, plan Vercel Pro, base managée payante) sans décision explicite du porteur.
5. **Pas de rattachement deviné.** Une participation non résolue va en file de revue ; elle n'est jamais affectée « au plus probable » à un labo.
6. **Done = vérifié.** Une case n'est cochée que si ses critères d'acceptation sont vérifiés, les tests passent et une entrée de journal existe.
7. **Taille des tâches** : une tâche tient dans une session de travail / un commit. Sinon on la découpe ici avant de commencer.
8. **Les questions ouvertes ne se tranchent pas en codant.** Une tâche bloquée par une décision `D-xx` reste bloquée ; on passe à une tâche non bloquée du même jalon.

---

## 1. Jalon en cours

**M2 : Ingestion du lot 1, dédoublonnage, rattachement** (M1 clos le 14/12/2026, [journal 0018](journal/0018_2026-12-14_m1-clos-d-05-et-d-18-appliquees-codes-anr-normalis.md)), **avec M3 en parallèle** (D-23, 15/12/2026)

---

## 2. Décisions ouvertes (bloquantes)

| ID | Question | Proposition par défaut | Bloque | Décideur | Statut |
|---|---|---|---|---|---|
| D-01 | Hébergement de la base | Postgres managé gratuit (Neon via Vercel Marketplace) ; Parquet en sortie de pipeline | M1.1, M2.6 | Porteur | **Décidée le 08/12/2026** : Neon Free, région AWS Europe Central 1 (Francfort), branche `production` ([journal 0002](journal/0002_2026-12-08_d-01-base-neon-et-connexion-du-pipeline.md)) |
| D-02 | Plan Vercel : le plan Hobby est réservé à un usage non commercial ; usage institutionnel compatible ? | Vérifier les conditions ; sinon compte institutionnel | M3 | Porteur / DSI | **Décidée le 15/12/2026** ([journal 0025](journal/0025_2026-12-15_m2-1-connecteur-scanr-d-02-et-d-23-m3-en-parallele.md)) : usage non commercial (projet sans but lucratif, page partagée de façon ciblée, preuve de concept pour obtenir un financement) : plan Hobby conservé |
| D-03 | Unité de compte « contrat » : projet distinct ou participation (projet × structure) ? | Afficher les deux, défaut = projets distincts par périmètre | M2.5, M3 | Porteur | Ouverte : point méthodologique important, à trancher **après un test sur données réelles** en M2.7 (comparaison des deux unités sur le lot 1, une fois les participations rattachées en M2.6 ; déplacé de M2.5 le 15/12/2026), décision du porteur du 15/12/2026 ([journal 0019](journal/0019_2026-12-15_ingestion-par-github-actions-secrets-et-archives-b.md)) |
| D-04 | Montants : coût total, aide totale ou aide reçue par le partenaire ? | Aide reçue par le partenaire quand la source la donne, sinon aide totale signalée comme telle | M3 | Porteur | Ouverte |
| D-05 | Période couverte | Depuis 2010 (ANR_01 / ANR_02) ; 2014 pour l'UE (H2020) | M2 | Porteur | **Décidée le 14/12/2026** ([journal 0018](journal/0018_2026-12-14_m1-clos-d-05-et-d-18-appliquees-codes-anr-normalis.md)) : depuis 2010 pour l'ANR, depuis 2014 pour l'UE. Côté application, la période affichée se choisit par une réglette (années de début et de fin) et un calendrier (dates) : M3.8 |
| D-06 | Source de vérité des laboratoires et de leur rattachement aux facultés / établissements-composantes | Base CRAFT (RNSR) + table de correspondance labo → nœuds de périmètre fournie par le porteur | M1.2 | Porteur | **Décidée le 08/12/2026** : table consolidée `data/export/cdp/laboratoires.csv` du projet OpenAlex-PartenairePrive ([S56](docs/sources.md#s56), [journal 0009](journal/0009_2026-12-08_m1-2-perimetre-upsaclay-charge-depuis-s56-d-06.md)). Les facultés n'y figurent pas (voir D-14) |
| D-07 | Interface conversationnelle : outil, modèle et intégration | Open WebUI auto-hébergé, modèle local via Ollama, accès en lecture seule | M8 | Porteur | **Décidée le 14/12/2026** ([journal 0013](journal/0013_2026-12-14_d-07-d-08-d-15-a-d-17-decisions-du-porteur-appliqu.md)) : Open WebUI + Ollama ; serveur MCP du projet en lecture seule sur les vues `mart_*` ; modèle par défaut Ministral 3 14B Instruct, challenger Qwen4-35B-A3B, choix confirmé par banc d'essai en M8.1 ([`docs/interface-conversationnelle.md`](docs/interface-conversationnelle.md)). Reste : serveur d'hébergement à confirmer avec la DSI |
| D-08 | Modèle PowerPoint institutionnel (.potx / .pptx) | À déposer dans [`app/templates/`](app/templates/README.md) | M7 | Porteur | **Décidée le 14/12/2026** : présentation institutionnelle du 10/12/2026 désignée comme modèle, versée vidée de son contenu ([`app/templates/modele_paris-saclay.pptx`](app/templates/modele_paris-saclay.pptx), [journal 0013](journal/0013_2026-12-14_d-07-d-08-d-15-a-d-17-decisions-du-porteur-appliqu.md)) |
| D-09 | Visibilité de l'application : publique ou protégée (SSO université, protection Vercel) ? | Protégée par défaut | M3 | Porteur / VP | **Décidée le 15/12/2026** ([journal 0024](journal/0024_2026-12-15_d-09-d-21-d-22-complement-cordis-et-adresse-publiq.md)) : **publique**, page partagée avec la DGSA ; adresse descriptive `projets-recherche-finances.vercel.app`, sans nom de personne |
| D-10 | Licence du dépôt et des données dérivées | Code MIT, données Licence Ouverte 2.0 (sous réserve des licences sources) | Publication | Porteur | Ouverte pour le code ; données tranchées par D-20 (ODbL, 15/12/2026) |
| D-11 | Référentiel des thématiques affichées (hors topic modeling) | Nomenclatures des financeurs (CES ANR, panels ERC, clusters Horizon) puis alignement sur les 63 thématiques UPSaclay (ENT0001-ENT0063) | M3.4, M6 | Porteur | Ouverte |
| D-12 | Vocation nationale : plusieurs établissements, chacun avec son périmètre | Code d'établissement dans le schéma dès maintenant (pas de migration après chargement) ; interface de chargement reportée en M9 | M1.1, M9 | Porteur | **Décidée le 08/12/2026** ([journal 0003](journal/0003_2026-12-08_m1-1-schema-valide-et-cree-sur-neon-d-12-d-13.md)). En échange : rien n'est retiré, seule l'interface multi-établissements est ajoutée, en M9 après M7 |
| D-14 | Affectation des structures sans règle GE et rattachement aux facultés (PE-FAC-*) | Cas par catégorie dans [`docs/perimetres.md`](docs/perimetres.md) | M1.2 | Porteur | **Décidée provisoirement le 14/12/2026** : les périmètres institutionnels chargés sont considérés comme validés en l'état ; ils seront réalignés sur le référentiel des structures de l'équipe AppliLabo / CRISalid à sa réception (M1.6). Décisions antérieures ([journal 0010](journal/0010_2026-12-08_d-14-premieres-decisions-du-porteur-appliquees.md), [journal 0011](journal/0011_2026-12-09_d-14-unites-uvsq-evry-et-structures-sans-tutelle.md)) : unités mixtes entre organismes et unités propres UVSQ / Évry dans le GE, structures sans tutelle rattachées d'après le RNSR, dernière validation DiReV appliquée. Reportés au réalignement : facultés (PE-FAC-*), 4 unités mixtes UVSQ / Évry à vérifier, 2 structures fermées, TREATMIND (7 entrées en `review_queue`) ([journal 0012](journal/0012_2026-12-14_handoff-et-validation-provisoire-des-perimetres.md)) |
| D-13 | Stockage des données brutes hors de la base (plafond de 1 Go) | Stockage objet S3 de Neon (bêta, 5 Go) ; repli : archives compressées versées par lots dans le dépôt ; cible : stockage S3 des serveurs de l'Université | M2.8, M4.2 | Porteur | **Décidée le 08/12/2026** ([journal 0003](journal/0003_2026-12-08_m1-1-schema-valide-et-cree-sur-neon-d-12-d-13.md))  ; **précisée le 15/12/2026** ([journal 0019](journal/0019_2026-12-15_ingestion-par-github-actions-secrets-et-archives-b.md)) : stockage objet Neon écarté (coût en volume) ; archives compressées sur GitHub, jointes à des versions (*releases*) du dépôt par l'ingestion GitHub Actions, hors historique git |
| D-15 | Régions et collectivités : méthode répliquable par région ou Île-de-France seule jusqu'à M9 ? | Île-de-France seule jusqu'à M9 ; gabarit régional étudié en M9 | M5, M9 | Porteur | **Décidée le 14/12/2026** ([journal 0013](journal/0013_2026-12-14_d-07-d-08-d-15-a-d-17-decisions-du-porteur-appliqu.md)) : Île-de-France seule (S36, S39, S40) jusqu'à M9 ; gabarit de périmètre régional en M9 (M9.5) |
| D-16 | Financeurs privés : mesurer le manque de couverture | Le rapport de couverture chiffre la part privée visible via Crossref et OpenAlex (S04, S05, lot 3) et documente le manque, sans ingestion dédiée | M2.7, M5.2 | Porteur | **Décidée le 14/12/2026** ([journal 0013](journal/0013_2026-12-14_d-07-d-08-d-15-a-d-17-decisions-du-porteur-appliqu.md)) : manque documenté dès M2.7 (financeurs privés connus sans source ouverte), chiffré en M5.2 avec S04 et S05 ; aucune ingestion dédiée |
| D-17 | Cas « projets de recherche liés au handicap » (DGSA) comme test d'acceptation de bout en bout, et recherche plein texte par périmètre au DoD de M3 | Requête thématique versionnée alignée sur le recensement bibliométrique ; couverture mesurée à chaque rapport ; recherche plein texte PostgreSQL au DoD de M3 | M2.7, M3 | Porteur | **Décidée le 14/12/2026** ([journal 0013](journal/0013_2026-12-14_d-07-d-08-d-15-a-d-17-decisions-du-porteur-appliqu.md)) : requête versionnée [`config/requetes/handicap.yaml`](config/requetes/handicap.yaml) (sept blocs, définition [S58](docs/sources.md#s58)), empreinte figée par test ; couverture du thème dans M2.7, M5.2 et M6.4 ; M3.7 ajoutée. En échange : aucune autre vue ajoutée en M3 |
| D-18 | Sources des opérateurs France 2030 relevées par le projet [hackathon-assemble-nationnal-dataset](https://github.com/waxland/hackathon-assemble-nationnal-dataset/tree/main/scripts) (liste du porteur, 14/12/2026) : lesquelles intégrer au catalogue, et dans quel lot ? | ADEME « Programmes d'État » rattaché à S16 (lot 3) ; jeux ANR `projetsia` et `public-france2030-indicateurs-cofinancements` rattachés à S10 (lot 3, contrôle croisé) ; lauréats France 2030 de info.gouv.fr par les captures de la Wayback Machine, S19 passant de hors périmètre au lot 3 (source datée et figée, choisie par le porteur ; à distinguer d'un contournement réseau, que CLAUDE.md proscrit) ; i-Nov déjà couvert par S17 ; démonstrateurs ville durable (CDC) et sites clés en main (DGE, ANCT) hors périmètre, faute d'être des projets de recherche ; recueil des AAP Bpifrance (PDF) documentaire, pour les dispositifs Bpifrance. En échange : rien n'est avancé avant M5.3 | M5.3, D-16 | Porteur | **Décidée le 14/12/2026** ([journal 0018](journal/0018_2026-12-14_m1-clos-d-05-et-d-18-appliquees-codes-anr-normalis.md)) : propositions appliquées au catalogue : jeu ADEME dans S16, S59 (jeux ANR France 2030), S19 au lot 3 par la Wayback Machine, recueil Bpifrance documenté dans S18 |
| D-19 | Intégrer les jeux AAPG de data.anr.fr ([S60](docs/sources.md#s60), signalés par le porteur le 15/12/2026) ? | Oui, au lot 1, comme **complément de S09** et non comme source de projets : jointure par code projet et code partenaire, apport limité à l'instrument fin (PRC, PRCE, JCJC, PRME), absent de S09, et au laboratoire et aux tutelles des partenaires, utilisés en M2.6 pour rattacher les partenaires sans RNSR (45 % des lignes de S09). Licence vérifiée avant ingestion. En échange : aucune tâche nouvelle, l'enrichissement entre dans M2.4 et M2.6 | M2.4, M2.6, M3.3 | Porteur | **Décidée le 15/12/2026** ([journal 0021](journal/0021_2026-12-15_d-19-complement-aapg-s60-applique.md)) : complément appliqué au staging de S09 ; licence ODbL relevée, d'où D-20 avant tout chargement en base |
| D-20 | Licence des données dérivées : S60 et S61 (data.anr.fr) sont sous **ODbL** (attribution et partage à l'identique des bases dérivées utilisées publiquement), les autres sources du lot 1 sous Licence Ouverte. Comment publier les données qui les intègrent ? | Publier les données dérivées sous ODbL, avec mention de l'ANR et des autres producteurs ; la Licence Ouverte est compatible avec l'ODbL. Ce choix précise D-10 pour les données (le code reste sous MIT). Variante : garder les champs issus de S60 et S61 (instrument fin, comité, tutelles, libellés France 2030) hors des exports publics | M2.4 (chargement des champs S60), M3.3, D-10 | Porteur | **Décidée le 15/12/2026** ([journal 0022](journal/0022_2026-12-15_d-20-odbl-et-page-d-attente-mise-a-jour.md)) : option (a), données dérivées publiées sous ODbL avec mention des producteurs ; les champs S60 et S61 peuvent être chargés |
| D-21 | Participations des organismes nationaux (CNRS, CEA, Inserm, INRAE, Inria, ONERA, IHES) aux projets européens sans laboratoire identifié : comment les compter pour le périmètre ? Mesure du 15/12/2026 : 2 167 projets Horizon Europe et 3 127 projets Horizon 2020 n'ont pour lien avec Paris-Saclay qu'un de ces organismes, contre 337 et 175 avec un établissement du site ou un laboratoire du périmètre | Aucun rattachement automatique au périmètre : rattacher par le RNSR (Horizon Europe), par un établissement du site, ou par un lien d'une autre source (scanR, M2.1) ; les autres participations vont en `review_queue` avec le motif « organisme national sans laboratoire » et sont comptées à part dans le rapport de couverture (M2.7) | M2.6, M2.7 | Porteur | **Décidée le 15/12/2026** ([journal 0024](journal/0024_2026-12-15_d-09-d-21-d-22-complement-cordis-et-adresse-publiq.md)) : aucun rattachement automatique ; motif en `review_queue`, compte à part ; le tableau de bord et le PPT restituent clairement ces proportions et les choix de méthode (M3.6, M7.2, M8.3) |
| D-22 | Titres et dates des projets européens : la PCRI ne publie ni dates de début et de fin (tous programmes) ni titre pour Horizon 2020 (35 462 projets, mesuré le 15/12/2026). Compléter par le fichier projets de CORDIS ([S27](docs/sources.md#s27), lot 2, CC BY 4.0) ? | Oui, comme complément de S29 à S31 (même logique que D-19) : titre, dates de début et de fin, coût total, joints par le numéro de projet ; S27 reste au lot 2 pour le reste (participants, résultats). Titres nécessaires à la requête handicap (D-17) et à l'affichage, dates à la réglette et au calendrier (M3.8). Attribution CC BY compatible avec la publication sous ODbL (D-20). En échange : aucune tâche nouvelle, le complément entre dans M2.3 et M2.4 | M2.4, M3.8, D-17 | Porteur | **Décidée le 15/12/2026** ([journal 0024](journal/0024_2026-12-15_d-09-d-21-d-22-complement-cordis-et-adresse-publiq.md)) : complément CORDIS appliqué au staging de S28 à S31 (titre, dates, coût total, DOI du projet) |
| D-23 | Commencer M3 avant la *Definition of Done* de M2, pour améliorer l'application par itérations (exception à la règle 1) ? | Demande du porteur | M3 | Porteur | **Décidée le 15/12/2026** ([journal 0025](journal/0025_2026-12-15_m2-1-connecteur-scanr-d-02-et-d-23-m3-en-parallele.md)) : M2 et M3 avancent en parallèle ; M3 commence par une application sur les référentiels et la méthode, la connexion aux projets vient avec M2.4 ; rien n'est retiré de M2 |
| D-24 | Projets européens à charger : la PCRI couvre tous les projets Horizon 2020 et Horizon Europe, quel que soit le pays (60 842). Lesquels garder en base, sous la limite de 1 Go de Neon Free ? | Seuls les projets qui comptent au moins un participant établi en France (14 320), avec tous leurs partenaires ; base estimée à 337 Mo pour tout le lot 1, contre 805 Mo sans filtre (mesure sur une base locale le 15/12/2026). Option `--tous-les-projets-ue` pour revenir en arrière. En échange : rien n'est retiré du périmètre français | M2.4 | Porteur | **Décidée le 15/12/2026** ([journal 0029](journal/0029_2026-12-15_d-24-validee-et-procedure-de-chargement-complet.md)) pour ce premier projet : seuls les projets européens avec un participant en France ; base complète chargée plus tard avec une offre Neon payante (procédure : [`docs/chargement-complet.md`](docs/chargement-complet.md), option `projets_ue` = `tous` du workflow) |
| D-25 | Établissements rattachés par identifiant mais absents de `org_perimeter` : UVSQ (154 projets), Université d'Évry (38), ComUE Université Paris-Saclay (prédécesseur de l'EPE). Leurs participations sans laboratoire comptent-elles pour le périmètre ? | ComUE : oui, au nœud `PE-SIGNATURE-GENERIQUE`, comme l'Université Paris-Sud (prédécesseur). UVSQ et Université d'Évry : oui au niveau GE, dans un nœud dédié (`GE-UNIVERSITES-ASSOCIEES`), distinct des laboratoires, pour rester visibles à part. En échange : rien n'est retiré | M2.6, M2.7, M3.2 | Porteur | **Décidée le 15/12/2026** ([journal 0034](journal/0034_2026-12-15_d-25-et-d-26-appliquees-aliasing-methode-crisalid.md)) : proposition appliquée : ex-ComUE au nœud PE-SIGNATURE-GENERIQUE, UVSQ et Université d'Évry au nouveau nœud GE-UNIVERSITES-ASSOCIEES (110 projets ne tiennent qu'à elles) |
| D-26 | Noms sans identifiant : variantes des noms des établissements du site (« Université de Paris XI Paris-Sud Orsay » 126 participations, « ENS de Paris-Saclay » 50, « Université d'Évry-Val-d'Essonne » 38…) et centres d'organismes nationaux du site (« CEA Saclay » 188, « INRAE centre Île-de-France Versailles-Saclay » 57, « Inria centre Saclay » 27). Comment les traiter sans deviner ? | Une table d'alias versionnée (`config/referentiels/alias_noms.csv`) dont chaque ligne est validée par le porteur : alias d'un établissement du site → rattachement (méthode `alias_valide`) ; alias d'un centre d'organisme national → revue D-21, comptée à part avec la mention du site. Proposition initiale établie par l'agent à partir des noms les plus fréquents, jamais appliquée sans validation | M2.6, M2.7 | Porteur | **Décidée le 15/12/2026** ([journal 0034](journal/0034_2026-12-15_d-25-et-d-26-appliquees-aliasing-methode-crisalid.md)) : table d'alias appliquée automatiquement en V1 (méthode CRISalid : ROR, noms officiels, variantes fréquentes ; dernière appellation en date), validation humaine en V2 ; 177 projets du périmètre (3,9 %) ne tiennent qu'à un alias, à valider |

---

## 3. Jalons

### M0 : Cadrage du dépôt ✅

- [x] M0.1 Inventaire des sources ([`docs/inventaire/Sources_projets_finances_Paris-Saclay.xlsx`](docs/inventaire/Sources_projets_finances_Paris-Saclay.xlsx))
- [x] M0.2 Catalogue machine-lisible [`config/sources.yaml`](config/sources.yaml) + rendu [`docs/sources.md`](docs/sources.md) avec liens
- [x] M0.3 Périmètres institutionnels [`config/perimetres.yaml`](config/perimetres.yaml)
- [x] M0.4 Référentiel financeurs [`config/financeurs.yaml`](config/financeurs.yaml) et identifiants Paris-Saclay
- [x] M0.5 Fichiers de pilotage : `CLAUDE.md`, `todo-list.md`, `journal.md` + `journal/`
- [x] M0.6 Squelette technique : schéma SQL, pipeline Python (stubs + clés de dédoublonnage testées), CI

### M1 : Référentiels et modèle de données ✅

Clos le 14/12/2026 : *Definition of Done* vérifiée ([journal 0016](journal/0016_2026-12-14_m1-5-dispositifs-anr-et-horizon-europe-amorces.md), [journal 0018](journal/0018_2026-12-14_m1-clos-d-05-et-d-18-appliquees-codes-anr-normalis.md)). M1.6 reste ouverte, hors DoD.

*Definition of Done* : le schéma est créé sur la base cible, les tables `organization`, `establishment` (UPSACLAY), `perimeter_scale`, `perimeter_node`, `org_perimeter`, `funder` sont peuplées, et une requête renvoie la liste des labos de chaque nœud de périmètre.

- [x] M1.1 Valider [`db/schema.sql`](db/schema.sql) (revue porteur) et le créer sur la base cible : validé et appliqué sur Neon `production` le 08/12/2026, 16 tables, 3 vues ([journal 0003](journal/0003_2026-12-08_m1-1-schema-valide-et-cree-sur-neon-d-12-d-13.md))
- [x] M1.2 Importer les laboratoires du périmètre et leurs rattachements aux nœuds GE / PE / ETAB. Fait les 08 et 09/12/2026 depuis S56 et le complément RNSR : établissement UPSACLAY, 4 échelles, 275 nœuds, 258 laboratoires (2 inactives), 612 rattachements, 7 cas ouverts en revue ([journal 0009](journal/0009_2026-12-08_m1-2-perimetre-upsaclay-charge-depuis-s56-d-06.md), [journal 0010](journal/0010_2026-12-08_d-14-premieres-decisions-du-porteur-appliquees.md), [journal 0011](journal/0011_2026-12-09_d-14-unites-uvsq-evry-et-structures-sans-tutelle.md)). Validé provisoirement par le porteur le 14/12/2026 (D-14) ; facultés et cas en revue reportés à M1.6 ([journal 0012](journal/0012_2026-12-14_handoff-et-validation-provisoire-des-perimetres.md))
- [x] M1.3 Charger les financeurs depuis [`config/financeurs.yaml`](config/financeurs.yaml) : 26 financeurs canoniques et 7 alias de programme (sous-programmes UE vers `EC`, PIA vers `ANR`), chargés le 14/12/2026, empreinte vérifiée ([journal 0014](journal/0014_2026-12-14_m1-3-referentiel-des-financeurs-charge.md))
- [x] M1.4 Charger les institutions (tutelles, établissements-composantes, UVSQ, UEVE) avec SIREN, ROR, PIC, identifiants Paysage : 16 institutions (dont la ComUE et Paris-Sud, prédécesseurs de l'EPE), SIREN et Paysage 16/16, ROR 15/16, PIC 14/16 (provenance et confiance par identifiant), 8 relations, 12 rattachements institutionnels, chargés le 14/12/2026, empreinte vérifiée ([journal 0015](journal/0015_2026-12-14_m1-4-institutions-du-perimetre-chargees.md))
- [x] M1.5 Table des dispositifs (`funding_instrument`) amorcée pour ANR et Horizon Europe : 570 dispositifs tirés des sources (356 codes ANR_01, 166 actions ANR_02, 15 parties et 29 types d'action Horizon Europe d'après CORDIS, nœud Horizon 2020), alias de programme reliés, chargés le 14/12/2026, empreinte vérifiée ([journal 0016](journal/0016_2026-12-14_m1-5-dispositifs-anr-et-horizon-europe-amorces.md))
- [ ] M1.6 *(hors Definition of Done, à réception)* Réaligner le périmètre UPSACLAY sur le référentiel des structures de l'équipe AppliLabo / CRISalid (iso périmètre) : comparer structure par structure, appliquer par une transaction contrôlée par empreinte, solder les 7 cas en revue et charger les facultés si le référentiel les donne. Écarts déjà connus avec le recensement bibliométrique du 10/12/2026 : 484 unités contre 258, unités propres UVSQ / UEVE exclues là-bas. Exception consignée à la règle 1 : cette tâche peut s'exécuter pendant un jalon ultérieur, sans en bloquer aucun (décision du 14/12/2026) ; à réception, **nouveau run complet** des chargements de référentiel (périmètre, institutions) avec le nouveau référentiel, empreintes comparées au run précédent (demande du porteur, 14/12/2026)

### M2 : Ingestion du lot 1, dédoublonnage, rattachement

Sources du lot 1 : S01 scanR, S09 ANR_01, S10 ANR_02, S28-S31 PCRI (Horizon Europe, H2020, ERC, MSCA), S48-S50 référentiels. Voir [`docs/sources.md#lot-1-mvp`](docs/sources.md#lot-1-mvp).

*Definition of Done* : une commande unique reconstruit la base depuis zéro ; le rapport de couverture indique par source le nombre d'enregistrements bruts, de projets uniques et de participations rattachées ; ≥ 90 % des participations des labos pilotes sont rattachées à un labo ou à une institution, le reste est en file de revue ; le rapport donne la couverture du thème handicap (requête D-17 : projets par bloc et par niveau de confiance) et liste les financeurs privés connus sans source ouverte (D-16).

- [x] M2.1 Connecteur scanR (API Elasticsearch, filtrage sur les structures du périmètre) : RNSR des laboratoires lus en base et établissements du site (hors organismes nationaux, D-21), champ `persons` jamais demandé, période D-05 ; `rpf ingest --source S01`. Fait le 15/12/2026 ([journal 0025](journal/0025_2026-12-15_m2-1-connecteur-scanr-d-02-et-d-23-m3-en-parallele.md))
- [x] M2.2 Connecteurs ANR_01 et ANR_02 (fichiers projets + partenaires) : lecture CSV ou Excel, colonnes nominatives jamais lues, éditions antérieures à 2010 écartées (D-05), dispositifs rapprochés du référentiel ; `rpf ingest --source S09|S10` écrit le staging sans toucher la base ; S09 est complété par S60 (D-19 : instrument fin, comité, tutelles). Fait le 15/12/2026 ([journal 0020](journal/0020_2026-12-15_m2-2-connecteurs-anr-01-et-anr-02.md)) ; téléchargement réel à valider au premier lancement de l'action `ingestion`
- [x] M2.3 Connecteurs PCRI Horizon Europe, H2020, ERC, MSCA : `rpf ingest --source S28|S29|S30|S31`, staging seul ; 29 parties de programme Horizon 2020 ajoutées au référentiel des dispositifs et chargées (588 dispositifs). Fait le 15/12/2026 ([journal 0023](journal/0023_2026-12-15_m2-3-connecteurs-pcri-et-parties-horizon-2020.md)) ; D-21 et D-22 proposées
- [x] M2.4 Normalisation vers le schéma de staging ([`pipeline/src/rpf/models.py`](pipeline/src/rpf/models.py)) et chargement en base : **code prêt le 15/12/2026** ([journal 0028](journal/0028_2026-12-15_m2-4-chargement-en-base-et-archives-brutes-m2-8.md)) : migration appliquée sur `production` (titre et résumé anglais, instrument fin, source retenue, clé de participant), `rpf load` (priorité des sources, homonymes distincts, provenance, rechargement idempotent), testé sur une base locale avec tout le lot 1 ; reste le premier chargement réel par GitHub Actions (action `ingestion`, source `lot-1`), après D-24 ; **premier chargement réel le 15/12/2026** ([journal 0030](journal/0030_2026-12-15_m2-5-dedoublonnage-controles-doublons-probables-et.md)) : 44 648 projets, 296 500 participations, 373 Mo
- [x] M2.5 Dédoublonnage par clé native (code ANR, numéro de grant UE, DOI de projet) — règles dans [`docs/dedoublonnage.md`](docs/dedoublonnage.md) : **fait le 15/12/2026** ([journal 0030](journal/0030_2026-12-15_m2-5-dedoublonnage-controles-doublons-probables-et.md)) : fusion par clé native au chargement (contrôlée sur le premier chargement réel), 10 groupes `doublon_probable` en revue (`rpf dedup`, jamais fusionnés), jeu de test figé sur des cas réels ([`test_dedup_cases.py`](pipeline/tests/test_dedup_cases.py)), décalage des colonnes CORDIS corrigé ; le test de D-03 passe en M2.7, après le rattachement (M2.6)
- [x] M2.6 Rattachement des participations aux structures et nœuds de périmètre ; file de revue : **première version le 15/12/2026** ([journal 0031](journal/0031_2026-12-15_m2-6-rattachement-des-participations-et-file-de-re.md)) : `rpf link` (identifiants exacts RNSR > SIREN > PIC > ROR > Paysage, D-21, contradictions, noms identiques proposés en revue), lancé par l'ingestion ; D-25 et D-26 appliquées le 15/12/2026 ([journal 0034](journal/0034_2026-12-15_d-25-et-d-26-appliquees-aliasing-methode-crisalid.md)) : 4 542 projets dans le périmètre
- [ ] M2.7 Rapport de couverture et contrôle croisé sur 3 à 5 labos pilotes (liste à fixer avec le porteur) ; provenance par participation via `participation_source` et la vue `mart_participation_sources`
- [x] M2.8 Écriture des données brutes hors base (D-13, précisée le 15/12/2026) : chaque exécution d'ingestion compresse les fichiers sources et les joint à une version GitHub du dépôt (`repo://releases/<source_id>-<run_id>/<fichier>.gz`, empreinte SHA-256 en base) ; le workflow d'ingestion reçoit alors la permission d'écrire les versions ; stockage objet Neon écarté (coût en volume) ; **code prêt le 15/12/2026** ([journal 0028](journal/0028_2026-12-15_m2-4-chargement-en-base-et-archives-brutes-m2-8.md)) : `rpf archive` (colonnes nominatives retirées), version `brut-<source>-<exécution>` créée par le workflow ; à vérifier au premier chargement ; vérifié au premier chargement : version `brut-lot-1-49529016767`, 22 fichiers, colonnes nominatives retirées de 2 fichiers

### M3 : Tableau de bord MVP (Vercel), lot 1 uniquement

*Definition of Done* : application déployée (accès selon D-09), quatre vues fonctionnelles et une recherche plein texte par périmètre (D-17), filtrables par période (D-05), chaque graphique exportable en PNG, chiffres identiques au rapport de couverture ; la recherche « handicap » au périmètre du GE redonne la liste du rapport de couverture et s'exporte.

- [ ] M3.1 Initialiser l'app Next.js dans [`app/`](app/README.md) et la connexion en lecture seule à la base. **Itération 1 en ligne le 15/12/2026** ([journal 0026](journal/0026_2026-12-15_m3-1-iteration-1-de-l-application-next-js.md)) : application Next.js (dossier racine Vercel `app`, page d'attente retirée), pages Accueil, Dispositifs, Méthode, Sources sur les référentiels publics ; reste la connexion en lecture seule (rôle SQL créé par le porteur), avec M2.4
- [ ] M3.2 Vue par périmètre institutionnel (GE / PE / ETAB / labo)
- [ ] M3.3 Vue financeurs : nombre de contrats par financeur, nombre de dispositifs — *bloqué par D-03*
- [ ] M3.4 Vue thématiques à partir des nomenclatures des financeurs — *bloqué par D-11*
- [ ] M3.5 Export PNG de chaque graphique
- [ ] M3.6 Mention des sources et de la date de mise à jour sur chaque vue, avec les choix de méthode et leurs proportions (participations rattachées, en revue, organismes nationaux sans laboratoire : D-21 ; projets qui ne tiennent qu'à un alias, à valider en V2 : D-26 ; universités associées : D-25)
- [ ] M3.7 Recherche plein texte par périmètre (titre, résumé, mots-clés ; recherche plein texte native de PostgreSQL, sans coût) et requêtes thématiques versionnées de [`config/requetes/`](config/requetes/) (D-17), avec export de la liste
- [ ] M3.8 Filtre de période commun à toutes les vues (D-05) : réglette des années de début et de fin, et calendrier pour des dates précises (années d'appel, dates de début et de fin des projets) ; valeurs par défaut propres à chaque établissement (D-12). Cas de référence : la période 2022-2026 du recensement « handicap », sur le périmètre iso de l'analyse bibliométrique (M1.6)

### M4 : Mise à jour régulière

*Definition of Done* : exécution planifiée qui tourne seule pendant 4 semaines, chaque exécution trace son `ingestion_run`, une alerte en cas d'échec.

- [ ] M4.0 **Secrets GitHub, avancés en M2** (le porteur n'utilise pas Claude Code ; ingestion par GitHub Actions, décision du 15/12/2026) : le porteur crée `DATABASE_URL_UNPOOLED`, `DATABASE_URL` et, s'il le souhaite, `CONTACT_EMAIL` (procédure : [`docs/architecture.md`](docs/architecture.md), section « Exécution des ingestions et secrets »), puis lance le workflow « Ingestion » avec l'action `controle-connexion`. Le proxy de l'environnement de l'agent refuse l'accès aux secrets GitHub : l'agent ne peut ni les créer ni les lire ([journal 0019](journal/0019_2026-12-15_ingestion-par-github-actions-secrets-et-archives-b.md))
- [ ] M4.1 Activer la planification dans [`.github/workflows/ingest.yml`](.github/workflows/ingest.yml)
- [ ] M4.2 Mode incrémental (hash des enregistrements sources) et historique des exécutions
- [ ] M4.3 Alerte en cas d'échec ou de variation anormale des volumes

### M5 : Ingestion des lots 2 puis 3

- [ ] M5.1 Lot 2 : S03 OpenAIRE, S06 HAL, S13 PHRC, S14 INCa, S27 CORDIS (résumés), S39 DIM Île-de-France, S53 Recherche d'entreprises
- [ ] M5.2 Rapport de couverture lot 2 (gain par rapport au lot 1), dont le thème handicap (D-17) ; après le lot 3, part des financements privés visibles via S04 et S05 (D-16)
- [ ] M5.3 Lot 3 : S04 OpenAlex, S05 Crossref, S15 ANRS, S16 ADEME (dont « Programmes d'État »), S17 i-Lab / i-Nov, S19 lauréats France 2030 (Wayback Machine), S32 synthèses PCRI, S36 FEDER IdF, S40 SESAME, S51, S52, S59 jeux France 2030 de l'ANR (D-18)

### M6 : Analyse thématique (topic analysis)

*Contraintes* : modèles locaux uniquement (sentence-transformers, KeyBERT pour le nommage), calcul hors ligne dans le pipeline, résultats versionnés.

- [ ] M6.1 Corpus : titres + résumés des projets (langues FR / EN)
- [ ] M6.2 Embeddings locaux et regroupement ; nommage des topics par KeyBERT
- [ ] M6.3 Table `topic` / `project_topic` et vue dédiée du tableau de bord
- [ ] M6.4 Revue qualitative des topics avec le porteur ; un topic « handicap » vérifiable doit émerger et être comparé à la requête D-17

### M7 : Export PowerPoint sur modèle institutionnel

- [x] M7.1 Recevoir le modèle : reçu le 14/12/2026 (D-08), [`app/templates/modele_paris-saclay.pptx`](app/templates/modele_paris-saclay.pptx) ([journal 0013](journal/0013_2026-12-14_d-07-d-08-d-15-a-d-17-decisions-du-porteur-appliqu.md))
- [ ] M7.2 Export complet du tableau de bord vers PPTX (une diapositive par vue, sources en pied de page, une diapositive de méthode avec les proportions de D-21, D-25 et D-26 : chiffres de [`docs/perimetres.md`](docs/perimetres.md#chiffres-à-restituer-tableau-de-bord-page-méthode-diapositive-de-méthode-du-ppt))

### M9 : Plusieurs établissements (D-12)

Démarre après M7 (un seul jalon actif à la fois). Le schéma est déjà prêt (tables `establishment`, `perimeter_scale`, `perimeter_node`, `org_perimeter`).

*Definition of Done* : un second établissement définit son périmètre sans intervention dans le code, ses vues ne mélangent aucun chiffre avec celles de Paris-Saclay.

- [ ] M9.1 Schéma prédéfini du référentiel de structures (colonnes, identifiants acceptés RNSR / SIREN / ROR / Paysage, échelles et nœuds) avec gabarit CSV et règles de validation alignées sur les contraintes de la base
- [ ] M9.2 Amorcer un périmètre par recherche rapide d'une institution (index des organisations scanR / Paysage, [S49](docs/sources.md#s49))
- [ ] M9.3 Charger un référentiel par fichier CSV ou copier-coller, avec aperçu, validation et rapport d'erreurs (modèle d'interface : RawGraphs, <https://app.rawgraphs.io/>, <https://github.com/rawgraphs/rawgraphs-app>)
- [ ] M9.4 Cloisonnement des vues par établissement dans l'application (dépend de D-09)
- [ ] M9.5 Gabarit de périmètre régional (D-15) : décrire une région comme un établissement (financeurs, dispositifs, nœuds), l'Île-de-France servant de premier cas

### M8 : Interface conversationnelle

Démarre après M7 (D-07 décidée le 14/12/2026 : Open WebUI, Ollama, serveur MCP en lecture seule ; [`docs/interface-conversationnelle.md`](docs/interface-conversationnelle.md)).

*Definition of Done* : la question DGSA « projets de recherche liés au handicap pour l'Université Paris-Saclay » reçoit dans l'interface la même liste que la recherche de M3.7, avec sources et date, et un export PPT sur le modèle institutionnel (D-17).

- [ ] M8.1 Spécification courte (questions types, garde-fous, accès lecture seule) et banc d'essai d'une vingtaine de questions de référence pour confirmer le modèle (Ministral 3 14B par défaut, Qwen4-35B-A3B en challenger) sur le serveur retenu
- [ ] M8.1 bis Serveur MCP `rpf mcp` en lecture seule (outils paramétrés sur les vues `mart_*`, rôle PostgreSQL `SELECT` seul)
- [ ] M8.2 Interrogation des données en langage naturel
- [ ] M8.3 Génération d'un rapport PPT à façon à partir d'une question, avec la diapositive de méthode (D-21)

---

## 4. Hors périmètre explicite (ce que ce projet ne fera pas)

- Saisie ou correction manuelle des données sources dans l'application (les corrections vont dans les référentiels ou la file de revue).
- Évaluation de la performance des labos ou des chercheurs (classements individuels).
- Données nominatives de personnes au-delà de ce que publient les sources (pas d'annuaire de chercheurs).
- Données financières non publiques (contrats industriels directs, comptabilité interne).
- Gestion des candidatures et du pré-award.

---

## 5. Parking lot (hors périmètre tant qu'une décision ne les promeut pas)

| Date | Idée | Origine | Remarque |
|---|---|---|---|
| 07/12/2026 | Bpifrance détaillé via le CASD (S18) | Inventaire | Accès sur dossier, délais longs |
| 07/12/2026 | Extraction de la cartographie France 2030 (S19) | Inventaire | Pas d'export ouvert ; demander au SGPI plutôt que moissonner |
| 07/12/2026 | Taux de succès à partir des synthèses PCRI (S32) | Inventaire | Prévu en lot 3 pour l'ingestion seulement, pas de vue dédiée |
| 07/12/2026 | Financeurs étrangers NIH, NSF, UKRI (S44-S47) | Inventaire | Volume attendu faible |
| 07/12/2026 | Kohesio, SEDIA, FTS, keep.eu (S34, S35, S37, S38) | Inventaire | Recoupements UE secondaires |
| 07/12/2026 | Fouille de texte des délibérations régionales (S41) | Inventaire | Coût d'extraction élevé |
| 07/12/2026 | Réseau de collaborations entre labos / partenaires | Idée | Vue séduisante mais hors besoin exprimé |
| 07/12/2026 | Cartographie géographique des partenaires | Idée | Idem |
| 07/12/2026 | Lien projets → publications → brevets | Idée | Possible avec OpenAIRE / OpenAlex après M5 |
| 14/12/2026 | DGSA-handicap : test d'acceptation de fin de projet | Porteur (handoff du 14/12/2026) | **Promu par D-17 le 14/12/2026** ([journal 0013](journal/0013_2026-12-14_d-07-d-08-d-15-a-d-17-decisions-du-porteur-appliqu.md)) |
| 14/12/2026 | Recherche plein texte par périmètre dès M3 | Porteur (handoff du 14/12/2026) | **Promu par D-17 le 14/12/2026** : tâche M3.7 |
| 14/12/2026 | Projets financés par les opérateurs France 2030 (ADEME, ANR IA, CDC, DGE / ANCT, i-Nov, annuaire des lauréats sur la Wayback Machine, recueil des AAP Bpifrance), déjà collectés par le projet [hackathon-assemble-nationnal-dataset](https://github.com/waxland/hackathon-assemble-nationnal-dataset/tree/main/scripts) | Porteur | **Promu par D-18 le 14/12/2026** : S16, S19, S59, tâche M5.3 |
| 15/12/2026 | Jeux AAPG de data.anr.fr ([S60](docs/sources.md#s60)) : instrument fin, laboratoire et tutelles des partenaires | Porteur | **Promu par D-19 le 15/12/2026** : complément de S09 (M2.2) |
| 15/12/2026 | Lexique des actions France 2030 ([S61](docs/sources.md#s61)) : libellés et types des dispositifs `ANR:PIA` | Porteur | Proposé : mise à jour du référentiel des dispositifs avant M3.3 (158 codes sur 166) ; licence levée par D-20, reste la décision de promotion |
| 15/12/2026 | Types scanR sans financeur au référentiel : i-LAB (58 projets du périmètre), PIA hors ANR (53), Autres financements européens (37), i-PHD (16) | M2.1 | Écartés du lot 1 et comptés ; à reprendre avec S17 (i-Lab, i-Nov) et les opérateurs France 2030 (lot 3), et avec CORDIS (lot 2) |
| 15/12/2026 | Chargement complet des projets européens (tous pays) | Porteur (D-24) | Prêt (option `projets_ue` = `tous`, [`docs/chargement-complet.md`](docs/chargement-complet.md)) ; à lancer avec une offre Neon payante |
| 15/12/2026 | Validation humaine des alias (D-26) et revue des propositions D-21 | Porteur (D-26) | Prévue en V2 ; 177 projets à valider en priorité (ceux qui ne tiennent au périmètre que par un alias) |
