# 0071 · 2026-12-16 · Tableau de bord : visite guidée, export sous l'assistant, chiffres clés centrés, graphiques cliquables

- **Jalon / tâches** : demandes d'interface du porteur du 16/12/2026 (M3, sans nouvelle tâche de jalon)
- **Commit** : « Tableau de bord : visite guidée, export sous l'assistant, chiffres clés centrés, graphiques cliquables » (Journal: 0071)

## Contexte

Le porteur a demandé une série de retouches d'interface, faites ici :

- **Page du tableau de bord** :
  - « Exporter la sélection » passe sous l'assistant et suit le défilement de la page ;
  - le formulaire de recherche s'élargit et sa disposition se simplifie ;
  - un bouton de visite guidée Mantine remplace le texte « Mode d'emploi ».
- **Assistant** :
  - le détail de la réponse s'ouvre sur le côté droit ;
  - une barre de progression Mantine montre les questions restantes (x / 30).
- **Fiche projet** : la pastille du périmètre est placée après le nom du partenaire, pour que tous les noms soient alignés à gauche.
- **Tableaux** : chaque graphique reçoit un bouton qui réinitialise ses filtres, et les filtres s'appliquent aussi au tableau des données.
- **Chiffres clés** : les valeurs sont centrées et alignées d'une carte à l'autre, quelle que soit la longueur du libellé, qui reste aligné à gauche.
- **Thèmes et champs disciplinaires** : « (taxonomie OpenAlex) » quitte le titre pour la ligne de source, avec un lien vers la page Méthode.
- **Graphiques cliquables** : thématiques des financeurs (par exemple CE30), thèmes des projets et champs disciplinaires ouvrent la vue correspondante, comme les dispositifs.

## Réalisé

- **Mise en page** :
  - [`Blocs.tsx`](../app/src/components/Blocs.tsx) : la colonne de droite réunit l'assistant puis la boîte d'export, et reste fixe au défilement sur grand écran ;
  - le formulaire prend toute la largeur ;
  - sur petit écran, la boîte d'export suit le formulaire. C'est la même boîte, montrée ou masquée selon l'écran.
- **Formulaire** ([`Filtres.tsx`](../app/src/components/Filtres.tsx)) :
  - trois colonnes : Périmètre, Années d'appel (un seul libellé pour « de » et « à »), Financeur ;
  - le thème passe dans « Plus de filtres », qui s'ouvre de lui-même quand un thème est choisi ;
  - les filtres posés depuis un graphique s'affichent en pastilles qu'on peut retirer.
- **Visite guidée** : [`VisiteGuidee.tsx`](../app/src/components/VisiteGuidee.tsx) utilise le composant `Tour` de Mantine, en six étapes : recherche, chiffres, graphiques, assistant, export, liste. Une zone absente ou masquée est sautée.
- **Assistant** ([`Assistant.tsx`](../app/src/components/Assistant.tsx)) :
  - réponse courte dans la colonne, avec un bouton « Détail de la réponse » qui ouvre un tiroir à droite (question, filtres, explication du modèle, valeurs écartées) ;
  - barre de progression « Questions restantes aujourd'hui x / 30 », affichée après une première question, puisque le reste n'est connu qu'à la réponse.
- **Chiffres clés** : valeur en haut de la carte, centrée, à la couleur de la charte, puis libellé aligné à gauche. Les valeurs sont donc sur une même ligne quelle que soit la longueur des libellés.
- **Graphiques** ([`Graphique.tsx`](../app/src/components/Graphique/Graphique.tsx)) :
  - bouton « Réinitialiser », qui n'apparaît qu'une fois un réglage changé (forme, groupe, nombre de lignes, séries masquées) ;
  - le tableau « Voir les données » suit le nombre de lignes choisi ; le CSV garde toutes les lignes ;
  - option `renvoi` : lien à la fin de la ligne de source.
- **Thèmes et champs** : titres sans « (taxonomie OpenAlex) », mention reportée dans la ligne de source avec un lien « Méthode des thèmes » vers la nouvelle section [`/methode#themes`](../app/src/app/methode/page.tsx).
- **Graphiques cliquables** : trois nouveaux paramètres d'adresse :
  - `thematique` : valeur publiée par le financeur, comparée telle quelle ;
  - `theme` : identifiant OpenAlex `T…`, nom lu en base pour l'affichage ;
  - `champ` : champ OpenAlex.
  - Ces paramètres valent pour le tableau de bord, la liste, les dispositifs, le CSV et les exports ; ils apparaissent dans la description de la sélection des exports et dans les lignes de source.
  - Une valeur mal formée est ignorée et signalée.
- **Fiche projet** : la pastille du périmètre suit le nom du partenaire.

## Inventaire avant et après (tableau de bord)

La page en production a été comparée à la version locale (liens, libellés accessibles, phrases), avec captures à 1400 et 390 px :

- **Aucun lien perdu** ; les thématiques gagnent des liens.
- **Bulle « Partager une sélection »** : son contenu est repris dans la première étape de la visite.
- **Mode d'emploi** : ses trois points sont repris dans les étapes 1 à 3 et 6 de la visite. Les liens Méthode et Sources restent à côté du bouton.
- **Autres écarts** : ils viennent des thèmes OpenAlex, absents de la base reconstruite en local, et de la clé ILaaS, absente en local.
- **Pas de défilement horizontal** à 390 px.

## Vérification

- **Application** : 14 tests (dont les nouveaux paramètres et le nettoyage des thématiques), `tsc`, `next build`, vérificateur Mantine à 0 erreur et 0 avertissement.
- **Recherche de codes** dans les pages et les exports : aucun D-xx ni Sxx.
- **Clic sur CE30** : 129 projets au grand établissement, autant que le comptage SQL direct.
- **Captures** : visite guidée (étapes 1 et 4), tiroir de l'assistant, cartes de chiffres, pastilles de la fiche projet.

## Décisions

- Aucune.

## Points ouverts / suite

- **« Les filtres doivent être appliqués pour tous les tableaux, y compris la liste dans la page projet »** : traité pour les tableaux des graphiques. Le sens de « liste dans la page projet » est à préciser avec le porteur.
- **Valeur longue dans une carte de chiffres** (« non publiée » sur une fiche projet) : elle passe sur deux lignes.
