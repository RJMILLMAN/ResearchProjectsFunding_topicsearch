# 0045 · 2026-12-15 · Interface : présentation, formulaire simplifié, graphiques au choix, fiche projet ANR, assistant V2

- **Jalon / tâches** : M3.2, M3.3, M3.4, M3.5 (cochée), M3.6 ; D-32 proposée
- **Commit** : « Interface : présentation, formulaire simplifié, graphiques au choix, fiche projet sur le modèle ANR, assistant V2 » (Journal: 0045)

## Contexte

Demandes du porteur du 15/12/2026 sur l'application Vercel :

1. titre de la page, description de l'outil et des données, mode d'emploi rapide, détail dans des bulles « i » ;
2. formulaire simplifié : périmètre avec sous-périmètre en liste déroulante, laboratoires en recherche déroulante dans le même champ, plusieurs laboratoires possibles ; chiffres et graphiques clés selon la sélection, inspirés du modèle de diapositives ;
3. tableau de bord : choix du type de graphique (barres, séries temporelles, anneau) ; topics des projets ; liste des projets en bas de page ;
4. retrait de la phrase à trous en bas de page, au profit d'un assistant en colonne droite ; réponse du porteur : garder Open WebUI en M8, ne poser dans le site que l'emplacement de l'assistant (V2), avec une bulle sur les contraintes de la DSI (modèle ouvert Ollama ou Mistral) ;
5. fiche projet : chiffres clés et graphiques, présentation sur le modèle de https://anr.fr/ProjetIA-22-PETQ-0006 ou lien vers la page de présentation.

Pour les topics, réponse du porteur : reprendre la méthode de CRISalid (https://github.com/orgs/CRISalid-esr/repositories), sinon un petit modèle de type BERT sur titre et résumé.

## Réalisé

**Présentation et bulles.** [`Presentation.tsx`](../app/src/components/Presentation.tsx) : titre, une phrase sur l'outil, les données (ANR depuis 2010, Commission européenne depuis 2014, scanR, date de mise à jour) et le mode d'emploi en trois temps ; sources, méthode de rattachement et partage d'une vue dans des bulles [`Info.tsx`](../app/src/components/Info.tsx), ouvertes au survol et au clavier.

**Formulaire.** [`Filtres.tsx`](../app/src/components/Filtres.tsx) remplace la barre de filtres :
- recherche en tête ;
- périmètre en deux temps (niveau, puis sous-périmètre) ;
- laboratoires en recherche déroulante à choix multiple (pastilles retirables, accents ignorés) ;
- dispositif, type et rôle repliés sous « Plus de filtres ».

Le paramètre `perimetre` accepte plusieurs valeurs ([`filtres.ts`](../app/src/lib/filtres.ts), test ajouté) ; la requête filtre par `any($2::text[])` ([`requetes.ts`](../app/src/lib/requetes.ts)). Le « périmètre à 14 » ne s'affiche que pour le grand établissement entier.

**Graphiques.** Composant commun [`Graphique.tsx`](../app/src/components/Graphique.tsx), sur la charte des diapositives (titre-message, sous-titre, note de source).
- Types au choix : courbes par financeur ou colonnes pour les années (années sans projet comptées à zéro), anneau ou barres pour les financeurs, barres triées avec valeur en bout pour le reste.
- Couleurs : prune de la charte pour une série ; une couleur fixe par financeur tirée de la palette catégorielle validée ([`couleurs.ts`](../app/src/lib/couleurs.ts)), qui ne change pas quand un filtre retire un financeur.
- Lecture : infobulle au survol, légende, tableau « Voir les données ».
- **Export PNG** avec titre, légende et source, vérifié par téléchargement dans un navigateur : **M3.5 cochée**.

Les séries par année et par financeur s'ajoutent à la vue d'ensemble (cache `vue-ensemble-v4`). Les thématiques « Non classé » sont distinguées par financeur.

**Pages.**
- [`page.tsx`](../app/src/app/page.tsx) : présentation, formulaire, chiffres clés, six graphiques, méthode condensée, vingt premiers projets ([`ListeProjets.tsx`](../app/src/components/ListeProjets.tsx)).
- [`projets/page.tsx`](../app/src/app/projets/page.tsx) : mêmes filtres, chiffres et deux graphiques de la sélection, liste paginée.
- Aides communes : [`vue.ts`](../app/src/lib/vue.ts).
- Les composants `BarreFiltres`, `Barres` et `PoserQuestion` sont retirés. La grammaire [`config/questions.yaml`](../config/questions.yaml) reste, pour le serveur MCP de M8.1 bis.

**Assistant (V2).** [`AssistantAVenir.tsx`](../app/src/components/AssistantAVenir.tsx), en colonne de droite du tableau de bord, de la liste et de la fiche. Sa bulle donne les contraintes : modèle ouvert (Mistral ou Ministral par Ollama) sur un serveur de l'Université, à confirmer avec la DSI, aucune donnée vers un service payant, lecture seule. Aucun modèle n'est appelé ; le dialogue de M8 reste dans Open WebUI (D-28).

**Fiche projet** ([`projets/[id]/page.tsx`](../app/src/app/projets/[id]/page.tsx)), sur le modèle de la page ANR :
- en-tête : financeur et programme, titre, acronyme, mots-clés et classement du financeur ;
- quatre chiffres clés : aide totale, partenaires, aide reçue par le périmètre et sa part, durée ;
- résumé, avec l'anglais replié ;
- informations générales, dont l'organisation coordinatrice et jamais de personne ;
- consortium : graphique de l'aide par partenaire (périmètre en prune), laboratoire du périmètre affiché ;
- liens utiles : fiche ANR (`Projet-` pour les appels hors PIA, `ProjetIA-` pour PIA / France 2030), publications HAL citant le projet, fiche CORDIS, DOI du financement ;
- provenance.

La requête de la fiche ajoute mots-clés, résumé anglais et laboratoires du périmètre (cache `fiche-v3`). Les modèles d'adresse sont inscrits dans le catalogue (S12, S27, S06) et [`docs/sources.md`](../docs/sources.md) est régénéré.

**Charte.** Couleur d'accent prune (`#63003C`), texte `#313E48`, police Open Sans en tête de pile ([`globals.css`](../app/src/app/globals.css)) ; page en deux colonnes, une seule sous 62 rem.

**Contrôles.** `npm test` (8 tests), `tsc`, `next build` ; vérification visuelle sur la base locale fictive `rpf_test` (tableau de bord, choix de laboratoires, liste, fiche, bulle, export PNG). Défauts corrigés au passage :
- textes trop petits une fois le graphique réduit ;
- anneau invisible à 100 % ;
- colonne unique trop large ;
- pluriels.

Documents mis à jour : [`docs/tableau-de-bord.md`](../docs/tableau-de-bord.md) (sections 2 bis, 3, 4, 6, lots G et H), [`app/README.md`](../app/README.md), [`todo-list.md`](../todo-list.md), [`handoff.md`](../handoff.md).

## Décisions

- **D-32 proposée, non tranchée** : thèmes des projets. Proposition :
  - classement de chaque projet dans la taxonomie d'OpenAlex (environ 4 500 topics, CC0) par similarité cosinus des embeddings, méthode de crisalid-taxi ;
  - un petit modèle multilingue local (`intfloat/multilingual-e5-small`) calculé dans GitHub Actions ;
  - un seuil calibré sur un échantillon relu par le porteur ;
  - des tables `topic` et `project_topic` et un bloc « Thèmes des projets » classé par nombre de projets de la sélection (recherche comprise).

  Elle avance M6.3 dans M3, remplace M6.2 (regroupement et KeyBERT) et promeut la seule taxonomie de S04 au lot 1. Rien n'est construit avant la décision (règles anti-dérive 2 et 3).
- Choix du porteur appliqués : assistant de la V2 limité à un emplacement, Open WebUI gardé pour M8 (D-28 inchangée).

## Sources consultées

- Page projet ANR de référence : https://anr.fr/ProjetIA-22-PETQ-0006 ([S12](../docs/sources.md#s12)).
- CORDIS, fiches projets : https://cordis.europa.eu/project/id/{grantId} ([S27](../docs/sources.md#s27)).
- HAL, recherche par référence ANR : https://hal.science/search/index/?q=anrProjectReference_s:"{CODE}" ([S06](../docs/sources.md#s06)).
- Dépôts CRISalid (méthode crisalid-taxi) : https://github.com/orgs/CRISalid-esr/repositories.

## Points ouverts / suite

- D-32 à trancher, puis bloc « Thèmes des projets » (migration sur branche temporaire, action GitHub Actions de calcul, vue `app_topic`).
- Police Open Sans : déclarée mais non chargée (budget nul, pas de service de polices) ; repli sur la police du système.
- M3.7 (requête « handicap » versionnée, exemple DGSA) et M3.8 (réglette, calendrier) restent à faire.
- Fiche projet : la date de fin ANR reste absente des données ouvertes ; la bulle renvoie à la fiche du site de l'ANR.
