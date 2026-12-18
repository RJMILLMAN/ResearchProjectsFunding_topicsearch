# Tableau de bord : conception de la page d'accueil (M3)

Statut : **conception du 15/12/2026, construite le même jour** ([journal 0035](../journal/0035_2026-12-15_m3-tableau-de-bord-dgsa-barre-de-filtres-vues-app-.md)) ; **deuxième itération de l'interface le 15/12/2026** (journal 0045 : présentation, formulaire simplifié, graphiques au choix, fiche projet sur le modèle ANR, emplacement de l'assistant) ; **le 16/12/2026** : graphiques réglables, exports PowerPoint et Excel (journaux 0051 à 0053), thèmes OpenAlex (journal 0058), interface en Mantine (journal 0059), assistant ILaaS (journaux 0060 à 0062) ; **les 17 et 18/12/2026** : périmètres par tutelles, menu Périmètre arborescent et graphique des périmètres institutionnels (journaux 0074 à 0076), recherche avancée et thème versionné lu ligne à ligne (journal 0077, D-43). Ce document précise M3.1 à M3.8 pour la page d'accueil destinée à la DGSA. Décisions du porteur du 15/12/2026 qui s'y appliquent : **D-03** (projets distincts en tête, participations à côté), **D-04** (aide reçue par le périmètre, avec sa couverture), **D-11** (nomenclatures des financeurs), **D-27** (périmètre à 14) et **D-28** (Open WebUI séparé).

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
| Périmètre | `perimetre` | une échelle (`GE` grand établissement, `UA` universités associées) ou des nœuds de [`perimetres_tutelles.yaml`](../config/perimetres_tutelles.yaml) (périmètres, établissements, organismes, facultés, laboratoires `LABO-<RNSR>`), séparés par des virgules | `GE` | `GE,UA` = grand établissement et universités partenaires ; « périmètre à 14 » : D-27, section 4. Menu arborescent (section 2 bis) ; les anciens codes (`PE`, `ETAB`) sont ignorés et signalés |
| Période | `debut`, `fin` | années d'appel ou d'édition, de 2010 à 2035 | `debut=2010` (D-05), pas de fin | Calendrier des dates de début et de fin : M3.8, après la levée des limites ANR et IDF |
| Financeur | `financeur` | codes du référentiel ([`financeurs.yaml`](../config/financeurs.yaml)), plusieurs valeurs séparées par des virgules | tous | |
| Dispositif | `dispositif` | identifiants de `funding_instrument` (programme, partie ou dispositif) | tous | Le niveau programme regroupe ses dispositifs (ex. `ANR:PIA`) |
| Type de projet | `type` | instrument fin publié (PRC, JCJC, ERC-STG…) | tous | |
| Rôle | `role` | `coordinateur`, `partenaire`, `entite_affiliee`, `partenaire_associe` | tous | Rôle d'une participation **du périmètre** dans le projet |
| Recherche | `q` | texte libre, syntaxe de type moteur de recherche (guillemets pour une expression, `-mot` pour exclure, `or`) | aucune | D-30 : index de la vue `app_recherche` ([migration 0003](../db/migrations/0003_d30_recherche_plein_texte.sql)), accents ignorés, français et anglais, poids titre et acronyme > mots-clés et classements > résumés ; un mot seul d'au moins 4 caractères est aussi cherché dans les acronymes par trigrammes (fautes de frappe) ; liste triée par pertinence. Requêtes versionnées de [`config/requetes/`](../config/requetes/) (`requete=handicap`) : M3.7 |
| Recherche avancée | `av` | lignes « opérateur, champ, termes » en JSON, compressées (préfixe `z`) au-delà de 1 500 caractères | aucune | D-43 (18/12/2026) : section 2 ter |
| Page de la liste | `page` | entier | 1 | Revient à 1 quand un filtre change |

Exemple : `/?perimetre=ORG-CNRS,ETAB-CENTRALESUPELEC&debut=2018&fin=2024&financeur=ANR&role=coordinateur`. Plusieurs valeurs : séparées par des virgules (`financeur=ANR,EC`).

Règles :
- toute valeur inconnue est ignorée et signalée sous la barre (« filtre ignoré »), jamais interprétée au plus proche ;
- les filtres s'écrivent dans l'adresse sans recharger la page, et le formulaire fonctionne aussi sans JavaScript (envoi `GET`) ;
- un bouton « Réinitialiser » revient aux valeurs par défaut, un bouton « Copier le lien » copie l'adresse.

### 2 bis. Formulaire simplifié (itération du 15/12/2026)

- **Recherche** en tête, sur toute la largeur.
- **Périmètre** (17/12/2026, journaux 0074 à 0076) : un menu déroulant sous le champ, sans fenêtre surgissante, à cases à cocher, choix unique ou multiple, bouton « Valider » en bas.
  - Premier niveau : Grand établissement, Universités associées, puis, séparés par un trait court, Périmètre composantes, Établissements composantes, Organismes de recherche partenaires ; chaque entrée se déplie (facultés ou établissements ou organismes, puis laboratoires).
  - Recherche avec suggestions sur tous les niveaux ; une suggestion choisie est cochée et l'arbre se déplie jusqu'à elle.
  - Décocher un enfant remplace le parent choisi par ses autres enfants ; un laboratoire sous deux organismes est coché ou décoché partout ([`perimetres.ts`](../app/src/lib/perimetres.ts)).
  - Après « Valider », le champ montre tout de suite le nouveau choix et un indicateur pendant le calcul de la page.
- Période et financeur restent visibles ; dispositif, type de projet et rôle sont repliés sous « Plus de filtres » (ouverts d'office quand l'un d'eux est posé).
- Sans JavaScript, le formulaire reste un envoi `GET` (le périmètre garde sa valeur).
- **Bulle de la barre de recherche** : opérateurs admis (OR, guillemets, tiret d'exclusion), recherche par racine en français et en anglais, acronyme approché.

### 2 ter. Recherche avancée (D-43, 18/12/2026)

- Lignes « opérateur, champ, termes » ([`RechercheAvancee.tsx`](../app/src/components/RechercheAvancee.tsx), règles dans [`avancee.ts`](../app/src/lib/avancee.ts)), avec « Ajouter une ligne » et « Effacer ». Opérateurs ET, OU, SAUF, lus de haut en bas ; champs : tous les champs, titre, mots-clés, titre ou mots-clés, résumé.
- Termes : variantes séparées par OR ; un terme de plusieurs mots ou entre guillemets est cherché tel quel ; un astérisque final accepte toutes les terminaisons ; mot entier, sans casse. Ce sont les règles des requêtes versionnées : les lignes du thème handicap donnent les mêmes projets que le thème.
- **Thème versionné** : le choisir remplit le formulaire bloc par bloc (termes du titre dans « Titre ou mots-clés », expressions du résumé dans « Résumé », reliés par OU ; titre seul en confiance haute). Lignes inchangées : le thème s'applique (calcul du pipeline, avec sa confiance) ; une ligne modifiée : la recherche avancée le remplace.
- Calcul : une requête par jeu de lignes, mise en cache, dont la liste de projets filtre ensuite toute la page. Environ 11 s en ligne pour les 14 lignes du thème au premier calcul, 2 à 3 s pour quelques termes.
- La ligne de source des graphiques et les critères des exports PowerPoint et Excel indiquent la recherche avancée.


## 3. Parcours et pages

| Étape | Adresse | Contenu | Dépend de |
|---|---|---|---|
| Vue d'ensemble | `/` | Présentation de l'outil et des données (bulles « i » pour le détail), formulaire, chiffres clés, graphiques au choix, proportions de méthode (D-21, D-25, D-26), vingt premiers projets ; assistant à venir en colonne de droite | fait (15/12/2026) |
| Financeur et dispositif | `/?financeur=…`, `/?dispositif=…` | Un clic sur un financeur ou un dispositif filtre toute la vue d'ensemble ; une page dédiée par financeur reste possible si le besoin s'en fait sentir | fait, sous forme de filtres |
| Thématiques | bloc de la vue d'ensemble | Nomenclatures des financeurs telles que publiées : comités ANR (CES), panels ERC, parties Horizon (D-11) | fait |
| Liste | `/projets` | Chiffres clés et deux graphiques de la sélection (années, financeurs), tableau paginé (50 par page, par pertinence si une recherche est posée, sinon par année décroissante), export CSV ; assistant à venir en colonne de droite | fait ; requêtes versionnées : M3.7 |
| Fiche projet | `/projets/[id]` | Sur le modèle des pages projets de l'ANR ([S12](sources.md#s12), ex. [ProjetIA-22-PETQ-0006](https://anr.fr/ProjetIA-22-PETQ-0006)) : financeur et programme, titre, acronyme, mots-clés et classement du financeur, chiffres clés (aide totale, partenaires, aide reçue par le périmètre et sa part, durée), résumé (anglais replié), informations générales (référence, dispositif et code, dates, aide, organisation coordinatrice), consortium (graphique de l'aide par partenaire, périmètre en prune ; laboratoire du périmètre ; jamais de personne), liens utiles (fiche ANR `Projet-` ou `ProjetIA-` selon le programme, publications HAL citant le projet [S06](sources.md#s06), fiche CORDIS [S27](sources.md#s27), DOI du financement), provenance | fait |
| Dispositifs | `/dispositifs` | Itération du 16/12/2026 : mêmes filtres que les autres pages (la recherche plein texte porte sur les projets), synthèse (dispositifs publiés, familles, projets, aide), graphique des familles de dispositifs en bulles famille × année ou en barres, table des dispositifs de la sélection (recherche sans accents dans les libellés, codes, familles et programmes ; filtre Financeur ; tri ; export CSV) dont le code mène à la page Projets filtrée sur ce dispositif. L'Appel à projets générique publié sans année par l'ANR (2014) est rangé sous `AAPG2014` | fait |

La page Dispositifs actuelle devient l'onglet référentiel de « Financeur et dispositif ». Méthode et Sources restent en l'état.

## 4. Vue d'ensemble (page d'accueil)

Ordre de lecture, de haut en bas :

0. **Présentation** : titre, ce que fait l'outil, les données (sources, date de mise à jour), le mode d'emploi en trois temps ; le détail (sources, méthode de rattachement, partage d'une vue) dans des bulles « i » pour garder la section courte.
1. **Formulaire** (section 2 bis).
2. **Chiffres clés** : projets distincts du périmètre (mis en avant, D-03) ; participations du périmètre ; aide reçue par le périmètre avec la part des participations dont elle est publiée (D-04) ; nombre de financeurs et de dispositifs.
   **Périmètre à 14 (D-27)** : quand le filtre de périmètre vaut `GE`, une ligne distincte donne le nombre de projets de plus si l'on comptait les centres des organismes nationaux du site sans laboratoire (549 au 15/12/2026, vue `app_centre_site`). Ils ne sont jamais additionnés aux chiffres clés. Les participations des organismes sans laboratoire hors du site restent exclues (D-21).
3. **Projets par année** : courbes par financeur (une couleur fixe par financeur) ou colonnes ; clic sur une colonne = filtres `debut` et `fin`. Le titre donne le message (« Pic en 2022 : … »), comme les diapositives de la charte.
4. **Projets par financeur** : anneau ou barres ; clic = étape « Financeur et dispositif ».
5. **Projets par dispositif** (quinze premiers) et **par thématique** (vingt premières classes, « Non classé » compris, D-11).
6. **Projets par nœud de périmètre** (GE, PE, ETAB, puis les dix premiers laboratoires) : clic = filtre `perimetre`. Rappel : les sommes par nœud ne s'additionnent pas.
7. **Choix de méthode et proportions** : projets qui ne tiennent qu'à un alias (177, 3,9 %), qu'à l'UVSQ ou l'Université d'Évry (110), participations en revue (8 819 organismes nationaux sans laboratoire, 889 centres du site), avec lien vers Méthode (M3.6).
8. **Liste des vingt premiers projets** de la sélection, avec lien vers la liste complète et l'export CSV.
9. Sources, date de mise à jour, licence ODbL.

En colonne de droite : l'**assistant à venir** (section 6).

Si la base ne répond pas, la page d'accueil affiche l'accueil sur les référentiels publics, avec la raison.

### Graphiques (itération du 15/12/2026)

Composant commun [`Graphique.tsx`](../app/src/components/Graphique/Graphique.tsx), sur la charte des diapositives de l'Université ([`app/templates/README.md`](../app/templates/README.md)) : titre-message, sous-titre, note de source.

- **Choix du type** quand il a un sens : évolution (courbes) ou colonnes pour les années, anneau ou barres pour les financeurs ; barres horizontales triées, valeur en bout de barre, pour les dispositifs, thématiques, nœuds et laboratoires. L'anneau est réservé aux financeurs (peu de parts, couleur fixe).
- **Couleurs** : prune de la charte (`#63003C`) pour une série ; une couleur fixe par financeur (ANR, Commission européenne, Île-de-France, INCa, ANSES) tirée de la palette catégorielle validée, qui ne change pas quand un filtre retire un financeur ([`couleurs.ts`](../app/src/lib/couleurs.ts)).
- Infobulle au survol, légende dès deux séries, tableau des données (« Voir les données »), **export PNG** de chaque graphique avec titre, légende et source (M3.5).

### Graphiques et charte (itération du 16/12/2026)

Demande du porteur du 16/12/2026, sur le modèle [handicap_GEUPSaclay_2022-2026](../app/templates/README.md) (gabarit institutionnel, décembre 2026) :

- **Lisibilité** : le graphique dessine à la largeur réelle de son conteneur (le texte garde sa taille) ; libellés repliés sur trois lignes au plus, jamais tronqués ; années étiquetées à pas régulier, la dernière toujours, sans chevauchement.
- **Titre et message inversés** : titre descriptif (« Projets par année d'appel »), puis le message en prune (« Pic en 2022 : 604 projets »).
- **Thématiques** : code du comité suivi de son nom (« CE20 · Biologie des animaux… »), sans les années du comité ; filtre Financeur (ANR par défaut) ; les projets sans thématique publiée sont donnés en note, pas en barre.
- **Dispositifs** : libellés regroupés par famille, sans l'année d'appel (l'Appel à projets générique réunit AAPG 2014 à 2026) ; vue en barres ou en **bulles famille × année** ; un clic filtre sur tous les dispositifs de la famille.
- **Réglages propres à chaque graphique** : type (évolution, colonnes, anneau, barres, bulles), filtre Financeur ou Échelle, nombre de lignes affichées, séries masquables d'un clic sur la légende ; **export PNG** (titre, message, légende, source) et **export CSV** (point-virgule, UTF-8 avec BOM pour Excel) des données affichées.
- **Charte** : en-tête prune avec le logo blanc de l'Université, logo prune en pied de page, police Open Sans servie par l'application (paquet `@fontsource/open-sans`, aucun appel à un service de polices). Couleurs des financeurs tirées du gabarit ([`couleurs.ts`](../app/src/lib/couleurs.ts)) : ANR `#970357`, Commission européenne `#0E87C9`, Île-de-France `#E7007B` (contrôles de daltonisme passés deux à deux), INCa et Anses regroupés en « Autres » gris dans les courbes. La charte complète déposée sur Cirrus n'est pas accessible depuis la session (accès authentifié) : à joindre au dépôt si d'autres couleurs secondaires doivent être reprises.

### Périmètres institutionnels (17 et 18/12/2026)

- Graphique « Projets par périmètres institutionnels Paris-Saclay » : vue de base (grand établissement, grand établissement et universités partenaires, les trois périmètres et, depuis le 18/12/2026, les universités associées seules), triée par nombre de projets, quel que soit le choix du menu ; interrupteur « Détail par établissement » (même taille que celui de la boîte d'export) qui ajoute, en retrait, les établissements, organismes ou facultés de chaque périmètre.
- Un seul périmètre choisi : son détail ; plusieurs : « Projets de la sélection, par périmètre institutionnel », avec le même interrupteur.
- Visite guidée : démarre seule à la première visite (stockage local du navigateur), relançable par son bouton.
- Menu Périmètre décoché par défaut (18/12/2026) : quand la page montre le grand établissement par défaut, aucune case n'est cochée ; choisir un périmètre, un établissement ou un laboratoire suffit, et valider sans rien cocher revient au grand établissement.

### Envoi à la DGSA (18/12/2026, journal 0079)

- Lien « Projets » du menu principal : il garde les filtres de la page (depuis le tableau de bord, la liste ou les dispositifs) ; les autres liens du menu restent sans paramètres.
- Montants : une aide enregistrée à zéro s'affiche « 0 € » ; sous 0,5 M€, en euros ; au-delà, en millions d'euros ([`montants.ts`](../app/src/lib/montants.ts)), sur le site et dans les exports.
- PowerPoint : date courte en bas à droite de la couverture ; sélection en titre de la diapositive des chiffres clés ; familles de dispositifs par année en bulles (formes modifiables) ; diapositive « Classement des projets par thématiques » (blocs du thème versionné, quand un thème est choisi) ; titres des thématiques (« Détail des thématiques scientifiques », « Thématiques scientifiques par clusters ») ; aide des principaux projets en milliers d'euros ; méthodologie en intertitres et listes ; libellés des barres horizontales alignés à gauche et non tronqués quand ils ne dépassent que de quelques caractères.
- Excel : onglet Institutions (détail par établissement, organisme, faculté ou université), colonne Laboratoires dans l'onglet Projets, liens vers les fiches retirés jusqu'à la livraison de l'application (parking lot), section « Financeurs couverts et financements absents » sous les sources, méthodologie corrigée (intitulé non répété, accords, séparateur des milliers).

### Thèmes des projets (D-32, 16/12/2026)

- **Calcul** : chaque projet (titre, mots-clés, résumé) est comparé aux 4 516 thèmes de la [taxonomie OpenAlex](sources.md#s63) selon la méthode de [crisalid-taxi](sources.md#s64), avec le modèle local [multilingual-e5-small](sources.md#s65). Le calcul tourne dans GitHub Actions (action `themes`, [`topics.py`](../pipeline/src/rpf/topics.py)) et retient au plus trois thèmes dont la similarité atteint 0,845, seuil choisi par le porteur ([`themes.yaml`](../config/themes.yaml)). Premier calcul : 3 833 projets classés sur 5 345 classables (72 %), 9 597 liens, 1 749 thèmes distincts.
- **Affichage** : deux graphiques de la vue d'ensemble, « Thèmes des projets » et « Champs disciplinaires des projets ». Ils sont classés par nombre de projets de la sélection et filtrables par domaine. Les noms de champs et de domaines sont traduits, les thèmes gardent leur libellé anglais d'OpenAlex. La fiche projet a une section « Thèmes (taxonomie OpenAlex) » avec le score, le classeur Excel un onglet « Thèmes OpenAlex », le rapport PowerPoint une diapositive des thèmes. Vue `app_theme_projet` (migration [`0007`](../db/migrations/0007_d32_themes_des_projets.sql)).
- **Limites** : les projets sans résumé ou au texte court sont moins souvent classés ; les thèmes de rang 2 et 3 sont moins sûrs que le premier. Le modèle de CRISalid (`bge-m3`) viendra dans un second temps.

### Interface en Mantine (16/12/2026)

Demande du porteur du 16/12/2026 : [Mantine](https://mantine.dev/) 9 remplace le CSS et les composants faits main (composants, thème, hooks), pour alléger la maintenance et préparer l'adaptation à d'autres établissements et à d'autres chartes (M9). La migration ne retire rien : mêmes pages, mêmes textes et bulles « i », mêmes filtres dans l'adresse, mêmes graphiques, mêmes exports (PNG, CSV, PowerPoint, Excel). Le contrôle a comparé, page par page, les textes et les liens avant et après, ouvert chaque bulle, puis testé les filtres, les graphiques, les tableaux, les exports et le menu sur téléphone.

- **Charte par établissement** : [`app/src/charte/`](../app/src/charte/) (identité, logos, couleur primaire en dix teintes générées par le générateur de couleurs de Mantine, prune de la charte à la teinte 6, couleurs des financeurs, police). Thème Mantine, graphiques et exports lisent cette charte.
- **Ce qui change à l'écran** : listes déroulantes avec recherche sans accents (périmètre, laboratoires, dispositifs), dispositifs à choix multiple (une famille de dispositifs choisie dans un graphique reste filtrée après « Appliquer »), menu repliable sur téléphone, chiffres clés en composant `Stat` (libellé au-dessus de la valeur), réglages des graphiques en contrôles segmentés et listes compactes, tableaux à défilement horizontal sur téléphone.
- **Ce qui ne change pas** : le dessin des graphiques (SVG maison : libellés repliés, années sans chevauchement, bulles famille × année, export PNG avec titre, message, légende et source). Mantine Charts (Recharts) n'offre ni ce repli des libellés ni cet export ; le passer en revue reste possible plus tard.
- **Mode clair seul**, celui des supports institutionnels.

## 5. Limites des données affichées dans l'interface

| Limite (15/12/2026) | Où l'afficher | Effet sur les filtres |
|---|---|---|
| ANR : aucune date de fin publiée (0 / 3 807) | Fiche projet, calendrier M3.8 | Le filtre de période porte sur l'année d'appel ; un filtre sur les dates de fin exclurait tous les projets ANR, il n'est pas proposé tant que la limite demeure |
| Île-de-France (DIM) : ni dispositif ni dates (145 projets) | Étape dispositif, fiche | Les projets IDF apparaissent sous « dispositif non publié » ; ils sortent dès qu'un filtre `dispositif` est posé, ce que la barre signale |
| Classement thématique ANR : 62 % des projets (2 384 / 3 807) | Thématiques | « Non classé » affiché comme une catégorie, jamais réparti |
| Aide par participation connue pour 84 % des participations du périmètre | Chiffres clés, fiche | Montant affiché avec son taux de couverture |

### Libellés des dispositifs (D-29)

Le libellé affiché vient de [`libelles_dispositifs.csv`](../config/referentiels/libelles_dispositifs.csv) : lexique France 2030 de l'ANR (S61) pour les codes PIA, « Appel à projets générique AAAA » pour les éditions AAPG, table sourcée ([`libelles_dispositifs_sources.yaml`](../config/referentiels/libelles_dispositifs_sources.yaml)) pour les autres programmes. Le code brut de la source reste affiché à côté. Statut : automatique en V1, à valider en V2.

## 6. Assistant (D-34) et grammaire des questions

**En ligne depuis le 16/12/2026** (D-34, journaux 0060 à 0062) : la colonne de droite du tableau de bord, de la liste et de la page Dispositifs porte l'assistant ([`Assistant.tsx`](../app/src/components/Assistant.tsx), route `/api/assistant`, [`assistant.ts`](../app/src/lib/assistant.ts)).

- **Ce qu'il fait** : une question en langage courant devient des filtres de l'adresse. Un modèle ouvert servi par ILaaS, l'infrastructure de l'ESR ([S66](sources.md#s66), `mistral-small-4-119b` par défaut, variable `ILAAS_MODELE`), propose les filtres, puis la vue filtrée s'ouvre et le formulaire se met à jour.
- **Garde-fous** :
  - le modèle ne lit pas la base et ne donne aucun chiffre ;
  - il reçoit les sigles des laboratoires et les libellés des dispositifs, que l'application résout par égalité exacte (nom inconnu ou ambigu écarté et signalé, jamais rattaché au plus proche), puis tout passe par `lireFiltres` ;
  - la réponse affiche d'abord le résumé des filtres appliqués, écrit par l'application, puis l'explication du modèle.
- **Plafond** : usage limité à un utilisateur pour l'instant (D-34), 30 questions par jour par défaut (`ASSISTANT_QUOTA_JOUR`), par empreinte d'adresse IP et au total. Le compteur est tenu dans Neon par la fonction `app_assistant_compter`, seule écriture de l'application ([migration 0008](../db/migrations/0008_d34_assistant_et_libelles_fr.sql)). L'adresse IP n'est jamais stockée : seule une empreinte du jour est gardée, et elle est effacée le lendemain.
- **Sans clé** (`ILAAS_API_KEY` absente), l'encart garde son texte d'attente.
- **D-28 est révisée** : l'application appelle un modèle. Open WebUI reste prévu, branché sur ILaaS ([`interface-conversationnelle.md`](interface-conversationnelle.md)).

La grammaire [`config/questions.yaml`](../config/questions.yaml) est gardée pour le serveur MCP de M8.1 bis.

Encart de la V1 (15/12/2026), remplacé : une colonne annonçait l'assistant de la V2 (Ollama de la DSI).

Conception initiale de l'encart, gardée pour mémoire :

Une phrase à compléter, dont chaque blanc est un filtre de la barre :

> Combien de **projets** financés par **[financeur]** au titre de **[dispositif]**, pour **[périmètre]**, entre **[année]** et **[année]**, où le périmètre est **[rôle]**, portant sur **[mots ou requête versionnée]** ?

- Valider la phrase ouvre la liste (`/projets`) avec les filtres dans l'adresse. Aucune interprétation libre : seuls des choix fermés et la recherche plein texte.
- Quelques questions d'exemple sont proposées sous forme de liens, dont la question DGSA : « projets de recherche liés au handicap, périmètre à 14, 2022-2026 ». Son périmètre dépend de **D-27**.
- **Préparation de M8** : la phrase est décrite par une grammaire versionnée (`config/questions.yaml` : intention, filtres, valeurs admises). Les fonctions de requête qui la servent sont celles que le serveur MCP en lecture seule exposera en M8.1 bis. Le modèle de langage n'aura qu'à remplir les mêmes blancs, et la réponse se vérifie en rouvrant le lien.
- **D-28** (15/12/2026) : le dialogue de M8 reste dans Open WebUI, séparé (D-07 confirmée) ; l'application Vercel n'appelle aucun modèle.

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
| G | Itération de l'interface : présentation et bulles « i », formulaire simplifié et laboratoires multiples, graphiques au choix et export PNG (M3.5), liste en bas de page, fiche projet sur le modèle ANR, emplacement de l'assistant (V2) | fait (15/12/2026) |
| G bis | Itération du 16/12/2026 : graphiques lisibles et réglables (filtres, PNG, CSV), charte de l'Université, page Dispositifs, boîte d'export (rapport PowerPoint `/export/pptx`, classeur Excel `/export/xlsx` avec un onglet par facette, Rapport, Méthodologie, Sources) | fait (journaux 0051 à 0053) |
| H | Thèmes des projets (taxonomie OpenAlex, méthode CRISalid) classés par nombre de projets de la sélection | fait le 16/12/2026 (D-32, seuil 0,845, journal 0058) ; libellés français prêts (D-34, écriture en attente de l'accord du porteur) ; bge-m3 dans un second temps |
| I | Interface en Mantine 9, charte par établissement (`app/src/charte/`) | fait le 16/12/2026 (journal 0059) |
| J | Assistant ILaaS (question → filtres), plafond par jour | fait le 16/12/2026 (D-34, journaux 0060 à 0062) |
