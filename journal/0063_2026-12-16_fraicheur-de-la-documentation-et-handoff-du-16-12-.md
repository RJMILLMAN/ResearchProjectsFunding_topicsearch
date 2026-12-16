# 0063 · 2026-12-16 · Fraîcheur de la documentation et handoff du 16/12/2026

- **Jalon / tâches** : pilotage (fin de session) ; M3, M7.2, M8 (états)
- **Commit** : « Fraîcheur de la documentation et handoff du 16/12/2026 » (Journal: 0063)

## Contexte

Le porteur demande s'il faut ouvrir une nouvelle session et veut un prompt de passation détaillé. Il demande d'abord de vérifier que la documentation du dépôt est à jour, pour éviter les pertes, les régressions et les débordements de périmètre.

## Constats

[`handoff.md`](../handoff.md) datait du 15/12/2026. Il ne mentionnait pas :
- les itérations du 16/12/2026 (graphiques, dispositifs, exports, thèmes, Mantine, ILaaS) ;
- D-31 à D-34 dans la liste des décisions ;
- les migrations 0007 et 0008, les secrets et variables ILaaS, les nouvelles actions du workflow.

Il décrivait encore M8 avec Ollama, l'application comme « à venir », et classait le jeu de dédoublonnage parmi les garde-fous à construire, alors qu'il est fait depuis M2.5.

[`todo-list.md`](../todo-list.md) n'avait pas été révisé depuis le journal 0038 :
- D-07 et D-28 n'indiquaient pas leur révision par D-34 ;
- M8.1 citait les modèles Ollama ;
- M8.2 et les thèmes OpenAlex de M3.4 n'avaient pas d'état ;
- l'interface Mantine n'avait pas de tâche.

[`docs/tableau-de-bord.md`](../docs/tableau-de-bord.md) décrivait encore l'assistant « à venir » et le lot H « à construire ».

## Réalisé

- [`handoff.md`](../handoff.md) réécrit :
  - instantané du 16/12/2026 (chiffres de la base relevés le jour même : 44 648 projets, 296 500 participations, 4 856 projets au grand établissement et 5 396 avec les centres, 10 256 entrées en revue, 707 Mo) ;
  - changements du jour, tâches en attente du porteur et chemin critique ;
  - règles du porteur, garde-fous en place et à construire, environnement (Neon, Vercel, actions, secrets, ILaaS, bases locales, réseau) ;
  - décisions, commandes, prompt de session.
- [`todo-list.md`](../todo-list.md) :
  - date de révision ;
  - jalon en cours, avec les avancements de M7.2 et M8.2 ;
  - D-07 et D-28 révisées par D-34 ;
  - état de M3.4 et nouvelle tâche M3.9 (Mantine, faite) ;
  - M8.1 et M8.2 décrits avec les modèles d'ILaaS ;
  - contrainte de M6 précisée : D-34 n'ouvre ILaaS que pour la traduction ;
  - quatre entrées au parking lot (bge-m3 servi par ILaaS, conditions d'Aristote, sous-champs OpenAlex, logos des exports).
- [`docs/tableau-de-bord.md`](../docs/tableau-de-bord.md) : statut, section 6 (assistant en ligne, garde-fous, plafond), lots H, I et J.

## Décisions

Aucune. Les entrées ajoutées au parking lot attendent une décision du porteur.

## Sources consultées

- [S66](../docs/sources.md#s66) (liste des modèles).

## Points ouverts / suite

- Écriture des libellés français des thèmes (action `traduction`), sur accord du porteur.
- DoD de M2 (commande unique de reconstruction), M3.7, M3.8.
