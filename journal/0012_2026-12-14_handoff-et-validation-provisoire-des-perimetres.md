# 0012 · 2026-12-14 · Handoff et validation provisoire des périmètres

- **Jalon / tâches** : M1 ; M1.2 cochée (validation provisoire), M1.6 ajoutée ; décisions D-14 (provisoire), D-07 (proposition mise à jour), D-15 à D-17 proposées (voir [`../todo-list.md`](../todo-list.md))
- **Commit** : « Handoff et validation provisoire des périmètres » (`Journal: 0012`)

## Contexte

Le porteur a transmis le 14/12/2026 un projet de `handoff.md` (rédigé avec un autre assistant) et le recensement bibliométrique « handicap » du 10/12/2026, en demandant de vérifier l'alignement du projet sur ses objectifs, son ordre de marche et ses garde-fous, et de corriger le document d'après l'état réel du dépôt. Il indique aussi que les périmètres institutionnels actuels sont à considérer comme validés, et que le référentiel des structures de l'équipe AppliLabo / CRISalid sera partagé pour aligner les périmètres.

## Réalisé

- [`../handoff.md`](../handoff.md) créé à la racine, corrigé d'après le dépôt :
  - M1.2 passe à validée provisoirement ; la prochaine tâche est M1.3, avec le chemin critique vers une première liste de projets financés (M1, D-05, M2, puis D-02, D-09, D-17 et M3) ;
  - garde-fous séparés entre « en place » (tests, CI, journal, migrations Neon, empreintes MD5, tests des clés de dédoublonnage) et « à construire » (reconstruction en une commande, contrôle des volumes par `ingestion_run`, jeu de test figé), pour ne pas les supposer actifs ;
  - environnement réel : base par le connecteur MCP Neon (pas de `neon login` en session cloud), commande `rpf referentiel perimetre`, dépôt public et sources privées lues depuis un clone, ordre M9 avant M8 ;
  - le cas « handicap » est décrit tel qu'il est : le recensement du 10/12/2026 couvre les publications et les thèses, pas les projets financés, que la base ne pourra fournir qu'après M2 ;
  - prompts de session et de relance réécrits en conséquence.
- [`../todo-list.md`](../todo-list.md) :
  - D-14 décidée provisoirement (périmètres validés en l'état, réalignement à réception du référentiel) ;
  - M1.2 cochée ; M1.6 ajoutée hors *Definition of Done*, avec une exception consignée à la règle 1 pour pouvoir l'exécuter pendant un jalon ultérieur ;
  - D-07 : proposition par défaut précisée (Open WebUI auto-hébergé, modèle local via Ollama, lecture seule), décision toujours ouverte ;
  - D-15 (régions), D-16 (financeurs privés), D-17 (test d'acceptation « handicap » et recherche plein texte au DoD de M3) proposées, ouvertes ;
  - parking lot : test d'acceptation DGSA-handicap et recherche plein texte par périmètre, en attente de D-17.
- [`../CLAUDE.md`](../CLAUDE.md) : `handoff.md` ajouté en tête de l'ordre de lecture.
- [`../docs/perimetres.md`](../docs/perimetres.md) : validation provisoire et écarts connus avec le recensement du 10/12/2026.
- Aucune modification de code ni de base.

## Corrections apportées au projet de handoff

| Point du projet | Constat dans le dépôt | Correction |
|---|---|---|
| Réponse partielle « handicap » attendue « cette semaine » | Aucune donnée de projet en base avant M2 ; un recensement des publications existe déjà | Chemin critique explicite, pas de raccourci hors pipeline |
| Comparaison des volumes après chaque ingestion | `ingestion_run` existe dans le schéma, la comparaison relève de M4.2 et M4.3 | Classée « à construire » |
| Jeu de test figé pour le dédoublonnage | Seuls les tests unitaires des clés existent | Classé « à construire » (M2.5) |
| `neon env pull` | Impossible en session cloud | Connecteur MCP Neon ; secrets en M4.0 |
| Financeurs privés « au parking lot (S18, S19, S25) » | S18, S19, S25 sont hors périmètre dans le catalogue ; S19 (France 2030) est public | D-16 reformulée |
| Commandes | `rpf referentiel perimetre` manquante | Ajoutée |
| Absent | Dépôt public, sources privées, ordre M9 avant M8, page d'attente Vercel | Ajoutés |

## Décisions

- **D-14 (porteur, 14/12/2026)** : périmètres institutionnels validés en l'état, réalignement sur le référentiel AppliLabo / CRISalid à sa réception.
- **Proposées, non tranchées** : D-15, D-16, D-17 ; proposition par défaut de D-07 précisée.

## Sources consultées

- [S04](../docs/sources.md#s04), [S05](../docs/sources.md#s05), [S18](../docs/sources.md#s18), [S19](../docs/sources.md#s19), [S25](../docs/sources.md#s25), [S36](../docs/sources.md#s36), [S39](../docs/sources.md#s39), [S40](../docs/sources.md#s40) : statut de lot vérifié dans [`../config/sources.yaml`](../config/sources.yaml).
- Recensement « La recherche sur le handicap à l'Université Paris-Saclay, 2022-2026 » (présentation interne du 10/12/2026, non versée) : méthode, périmètre et requête en sept blocs.

## Points ouverts / suite

- M1.3 : charger les financeurs.
- Réception du référentiel AppliLabo / CRISalid : M1.6.
- Pour D-17 : obtenir le texte de la requête versionnée en sept blocs du recensement du 10/12/2026.
