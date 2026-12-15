# Tableau de bord : conception de la page d'accueil (M3)

Statut : **conception du 15/12/2026, construite le même jour** ([journal 0035](../journal/0035_2026-12-15_m3-tableau-de-bord-dgsa-barre-de-filtres-vues-app-.md)). Ce document précise M3.1 à M3.8 pour la page d'accueil destinée à la DGSA. Décisions du porteur du 15/12/2026 qui s'y appliquent : **D-03** (projets distincts en tête, participations à côté), **D-04** (aide reçue par le périmètre, avec sa couverture), **D-11** (nomenclatures des financeurs), **D-27** (périmètre à 14) et **D-28** (Open WebUI séparé).

Inspiration : les tableaux de bord de [data.anr.fr](https://data.anr.fr/pages/aapg/) ([S60](sources.md#s60)), avec leurs filtres par édition, instrument, comité et action France 2030 appliqués à toutes les visualisations d'une page.

## 1. Principes

- **Une barre de filtres commune** à toutes les pages du parcours, inscrite dans l'adresse de la page : une vue filtrée se partage par simple copie du lien et se retrouve à l'identique.
- **Un parcours en entonnoir** : vue d'ensemble → financeur et dispositif → thématiques → liste → fiche projet. Chaque clic sur un graphique ajoute un filtre ; les filtres suivent la navigation.
- **Les limites des données sont affichées là où elles jouent**, pas seulement sur la page Méthode (section 5).
- **Les choix de méthode et leurs proportions** (D-21, D-25, D-26) restent visibles sur la vue d'ensemble (M3.6).
- **Lecture seule**, données agrégées ou publiques, aucune donnée personnelle : ni nom de porteur ANR, ni champ `persons` de scanR. La fiche projet montre des organisations, jamais des personnes.

## 2. Barre de filtres et adresse de la page

| Filtre | Paramètre | Valeurs | Défaut | Remarque |
|---|---|---|---|---|
| Établissement | `etab` | `UPSACLAY` | `UPSACLAY` | Réservé à M9 (D-12) ; masqué tant qu'il n'y a qu'un établissement |
| Périmètre | `perimetre` | une échelle entière (`GE`, `PE`, `ETAB`, `LABO`) ou un nœud ([`perimetres.yaml`](../config/perimetres.yaml)) | `GE` | `GE` = tout le grand établissement ; « périmètre à 14 » : D-27, section 4 |
| Période | `debut`, `fin` | années d'appel ou d'édition, de 2010 à 2035 | `debut=2010` (D-05), pas de fin | Calendrier des dates de début et de fin : M3.8, après la levée des limites ANR et IDF |
| Financeur | `financeur` | codes du référentiel ([`financeurs.yaml`](../config/financeurs.yaml)), plusieurs valeurs séparées par des virgules | tous | |
| Dispositif | `dispositif` | identifiants de `funding_instrument` (programme, partie ou dispositif) | tous | Le niveau programme regroupe ses dispositifs (ex. `ANR:PIA`) |
| Type de projet | `type` | instrument fin publié (PRC, JCJC, ERC-STG…) | tous | |
| Rôle | `role` | `coordinateur`, `partenaire`, `entite_affiliee`, `partenaire_associe` | tous | Rôle d'une participation **du périmètre** dans le projet |
| Recherche | `q` | texte libre, syntaxe de type moteur de recherche (guillemets pour une expression, `-mot` pour exclure, `or`) | aucune | D-30 : index de la vue `app_recherche` ([migration 0003](../db/migrations/0003_d30_recherche_plein_texte.sql)), accents ignorés, français et anglais, poids titre et acronyme > mots-clés et classements > résumés ; un mot seul d'au moins 4 caractères est aussi cherché dans les acronymes par trigrammes (fautes de frappe) ; liste triée par pertinence. Requêtes versionnées de [`config/requetes/`](../config/requetes/) (`requete=handicap`) : M3.7 |
| Page de la liste | `page` | entier | 1 | Revient à 1 quand un filtre change |

Exemple : `/?perimetre=ETAB-CENTRALESUPELEC&debut=2018&fin=2024&financeur=ANR&role=coordinateur`. Plusieurs valeurs : séparées par des virgules (`financeur=ANR,EC`).

Règles :
- toute valeur inconnue est ignorée et signalée sous la barre (« filtre ignoré »), jamais interprétée au plus proche ;
- les filtres s'écrivent dans l'adresse sans recharger la page, et le formulaire fonctionne aussi sans JavaScript (envoi `GET`) ;
- un bouton « Réinitialiser » revient aux valeurs par défaut, un bouton « Copier le lien » copie l'adresse.

## 3. Parcours et pages

| Étape | Adresse | Contenu | Dépend de |
|---|---|---|---|
| Vue d'ensemble | `/` | Chiffres clés, projets par année, par financeur, par dispositif, par thématique, par nœud de périmètre ; proportions de méthode (D-21, D-25, D-26) ; encart « Poser une question » | fait (15/12/2026) |
| Financeur et dispositif | `/?financeur=…`, `/?dispositif=…` | Un clic sur un financeur ou un dispositif filtre toute la vue d'ensemble ; une page dédiée par financeur reste possible si le besoin s'en fait sentir | fait, sous forme de filtres |
| Thématiques | bloc de la vue d'ensemble | Nomenclatures des financeurs telles que publiées : comités ANR (CES), panels ERC, parties Horizon (D-11) | fait |
| Liste | `/projets` | Tableau paginé (50 par page, par année décroissante), recherche plein texte, export CSV de la liste filtrée | fait ; requêtes versionnées : M3.7 |
| Fiche projet | `/projets/[id]` | Titre, acronyme, financeur, dispositif, années, résumé, participations (organisation, rôle, aide si publiée, appartenance au périmètre, sources), provenance | fait |

La page Dispositifs actuelle devient l'onglet référentiel de « Financeur et dispositif ». Méthode et Sources restent en l'état.

## 4. Vue d'ensemble (page d'accueil)

Ordre de lecture, de haut en bas :

1. **Barre de filtres** et rappel en une ligne des filtres actifs.
2. **Chiffres clés** : projets distincts du périmètre (mis en avant, D-03) ; participations du périmètre ; aide reçue par le périmètre avec la part des participations dont elle est publiée (D-04) ; nombre de financeurs et de dispositifs.
   **Périmètre à 14 (D-27)** : quand le filtre de périmètre vaut `GE`, une ligne distincte donne le nombre de projets de plus si l'on comptait les centres des organismes nationaux du site sans laboratoire (549 au 15/12/2026, vue `app_centre_site`). Ils ne sont jamais additionnés aux chiffres clés. Les participations des organismes sans laboratoire hors du site restent exclues (D-21).
3. **Projets par année** : clic sur une année = filtres `debut` et `fin`.
4. **Projets par financeur** (barres) : clic = étape « Financeur et dispositif ».
5. **Projets par dispositif** (quinze premiers) et **par thématique** (vingt premières classes, « Non classé » compris, D-11).
6. **Projets par nœud de périmètre** (GE, PE, ETAB, puis les dix premiers laboratoires) : clic = filtre `perimetre`. Rappel : les sommes par nœud ne s'additionnent pas.
7. **Choix de méthode et proportions** : projets qui ne tiennent qu'à un alias (177, 3,9 %), qu'à l'UVSQ ou l'Université d'Évry (110), participations en revue (8 819 organismes nationaux sans laboratoire, 889 centres du site), avec lien vers Méthode (M3.6).
8. **Poser une question** (section 6).
9. Sources, date de mise à jour, licence ODbL.

Si la base ne répond pas, la page d'accueil affiche l'accueil sur les référentiels publics, avec la raison.

Chaque répartition est un tableau accessible avec des barres ; l'export PNG (M3.5) reste à faire.

## 5. Limites des données affichées dans l'interface

| Limite (15/12/2026) | Où l'afficher | Effet sur les filtres |
|---|---|---|
| ANR : aucune date de fin publiée (0 / 3 807) | Fiche projet, calendrier M3.8 | Le filtre de période porte sur l'année d'appel ; un filtre sur les dates de fin exclurait tous les projets ANR, il n'est pas proposé tant que la limite demeure |
| Île-de-France (DIM) : ni dispositif ni dates (145 projets) | Étape dispositif, fiche | Les projets IDF apparaissent sous « dispositif non publié » ; ils sortent dès qu'un filtre `dispositif` est posé, ce que la barre signale |
| Classement thématique ANR : 62 % des projets (2 384 / 3 807) | Thématiques | « Non classé » affiché comme une catégorie, jamais réparti |
| Aide par participation connue pour 84 % des participations du périmètre | Chiffres clés, fiche | Montant affiché avec son taux de couverture |

### Libellés des dispositifs (D-29)

Le libellé affiché vient de [`libelles_dispositifs.csv`](../config/referentiels/libelles_dispositifs.csv) : lexique France 2030 de l'ANR (S61) pour les codes PIA, « Appel à projets générique AAAA » pour les éditions AAPG, table sourcée ([`libelles_dispositifs_sources.yaml`](../config/referentiels/libelles_dispositifs_sources.yaml)) pour les autres programmes. Le code brut de la source reste affiché à côté. Statut : automatique en V1, à valider en V2.

## 6. Encart « Poser une question » (sans modèle de langage, prépare M8)

Une phrase à compléter, dont chaque blanc est un filtre de la barre :

> Combien de **projets** financés par **[financeur]** au titre de **[dispositif]**, pour **[périmètre]**, entre **[année]** et **[année]**, où le périmètre est **[rôle]**, portant sur **[mots ou requête versionnée]** ?

- Valider la phrase ouvre la liste (`/projets`) avec les filtres dans l'adresse. Aucune interprétation libre : seuls des choix fermés et la recherche plein texte.
- Quelques questions d'exemple sont proposées sous forme de liens, dont la question DGSA : « projets de recherche liés au handicap, périmètre à 14, 2022-2026 ». Son périmètre dépend de **D-27**.
- **Préparation de M8** : la phrase est décrite par une grammaire versionnée (`config/questions.yaml` : intention, filtres, valeurs admises). Les fonctions de requête qui la servent sont celles que le serveur MCP en lecture seule exposera en M8.1 bis. Le modèle de langage n'aura qu'à remplir les mêmes blancs, et la réponse se vérifie en rouvrant le lien.
- **D-28** (15/12/2026) : le dialogue de M8 reste dans Open WebUI, séparé (D-07 confirmée) ; l'encart de Vercel n'appelle aucun modèle.

## 7. Accès aux données

- **Lecture directe de la base** par l'application (composants serveur Next.js, pilote `pg`, connexion mutualisée), avec le rôle `rpf_app_lecture` ([migration 0002](../db/migrations/0002_m31_vues_application.sql)). La variable `DATABASE_URL_LECTURE` est déclarée par le porteur dans Vercel, jamais affichée ni journalisée.
- Le rôle de connexion hérite de `rpf_lecture_vues`, qui n'a que `SELECT` sur les vues `app_*` : participations du périmètre, centres du site, projets, participations et sources d'un projet, nœuds, financeurs, dispositifs, comptes de la revue, date de mise à jour. Aucun accès aux tables, ni à `review_queue` au-delà des comptes. Transactions en lecture seule, 15 s par requête.
- **Rôle créé par SQL, pas par la console** : un rôle créé dans la console Neon hérite de `neon_superuser` (droits d'écriture sur toutes les tables), accordé par l'administrateur de Neon et que le propriétaire de la base ne peut pas retirer. Le rôle de connexion est donc créé par la migration, sans mot de passe ; le porteur le fixe dans l'éditeur SQL de Neon (`alter role rpf_app_lecture password '…'`).
- Requêtes paramétrées seulement ; filtres validés contre les référentiels avant toute requête ; `statement_timeout` court sur le rôle.
- Cache de l'application d'une heure (données modifiées seulement à l'ingestion), pour rester dans les heures de calcul de Neon Free.

## 8. Lots de réalisation

| Lot | Contenu | Dépend de |
|---|---|---|
| A | Barre de filtres (adresse, validation, sans JavaScript) ; encart « Poser une question » sur les mêmes filtres ; grammaire [`config/questions.yaml`](../config/questions.yaml) ; tests | fait |
| B | Vues `app_*` (migration 0002), rôle de lecture, couche d'accès | fait ; mot de passe à fixer par le porteur |
| C | Vue d'ensemble branchée sur la base | fait ; export PNG (M3.5) à faire |
| D | Liste et fiche projet, export CSV | fait |
| E | Thématiques (D-11) | fait, bloc de la vue d'ensemble |
| F | Question d'exemple DGSA, requête handicap | M3.7 |
