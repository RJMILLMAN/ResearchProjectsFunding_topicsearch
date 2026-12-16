# Interface conversationnelle (D-07, jalon M8)

Décision du porteur du 14/12/2026 : **Open WebUI auto-hébergé, modèle local servi par Ollama**, accès en lecture seule aux données. Ce document fixe le modèle et l'intégration retenus. Leur mise en œuvre reste au jalon M8, qui démarre après M7 (règle 1 de [`todo-list.md`](../todo-list.md)).

## Révision du 16/12/2026 : modèles servis par ILaaS (D-34)

Le porteur dispose d'une clé d'accès à ILaaS, la fédération de l'ESR qui sert des modèles ouverts sur des serveurs souverains, par la plateforme Aristote ([S66](sources.md#s66), <https://aristote.education/llm-access/>). L'API est compatible OpenAI (`https://llm.aristote.education/v1`). Décision du porteur (D-34) : trois usages, M8 avancé.

1. **Assistant dans l'application Vercel** (révise D-28). Une question en langage courant est traduite en filtres de l'adresse de la page : mots recherchés, périmètre, laboratoires, période, financeur, dispositif, type, rôle. Le modèle ne lit ni n'écrit dans la base et ne donne aucun chiffre : la réponse est la vue filtrée du tableau de bord, avec ses chiffres et ses sources. Les filtres proposés passent par le même contrôle que l'adresse ([`filtres.ts`](../app/src/lib/filtres.ts)) : une valeur inconnue est écartée et signalée. Usage limité à un utilisateur pour l'instant : plafond de questions par jour et par adresse IP. Le compteur est tenu dans Neon et ne garde de l'adresse qu'une empreinte du jour, effacée le lendemain. Code : [`app/src/lib/assistant.ts`](../app/src/lib/assistant.ts), route `/api/assistant`.
2. **Open WebUI branché sur ILaaS** (révise D-07 pour le serveur de modèles). Dans Open WebUI : *Réglages d'administration → Connexions → API OpenAI*, adresse `https://llm.aristote.education/v1`, clé du porteur, puis choix du modèle. Le serveur MCP du projet (M8.1 bis) reste l'accès aux données, en lecture seule. Il manque toujours un serveur pour héberger Open WebUI : rien n'est installé à ce jour.
3. **Traitements du pipeline** dans GitHub Actions : traduction en français des libellés des 4 516 thèmes OpenAlex (D-32), par lots, relue sur un échantillon avant écriture. Commande `rpf themes traduire`.

Le banc d'essai de M8.1 portera sur les modèles qu'ILaaS sert (liste par `/v1/models`) au lieu des modèles Ollama du tableau ci-dessous.

## Intégration

```
Open WebUI (≥ 0.6.31, MCP natif en Streamable HTTP)
   └─► Ollama (modèle local, appel d'outils)
   └─► serveur MCP du projet : `rpf mcp` (lecture seule)
          └─► rôle PostgreSQL en lecture seule sur les vues `mart_*` (Neon, puis serveur de l'Université)
```

- **Open WebUI est l'hôte MCP.** Ollama sert le modèle et son appel d'outils, mais n'a pas de client MCP : c'est Open WebUI qui se connecte au serveur MCP ([documentation Open WebUI](https://docs.openwebui.com/features/extensibility/mcp/)).
- **Un serveur MCP propre au projet, pas un accès SQL libre.** Il expose quelques outils paramétrés qui réutilisent les requêtes du tableau de bord : rechercher des projets par thème et par périmètre (requête versionnée, voir [`config/requetes/`](../config/requetes/)), compter par financeur ou par dispositif, lister les projets d'un laboratoire, donner la couverture et la date des sources. Les chiffres du chatbot sont ainsi ceux du tableau de bord (DoD de M3), et un petit modèle n'a pas à écrire de SQL.
- **Garde-fous.** Rôle PostgreSQL limité à `SELECT` sur les vues `mart_*`, `statement_timeout` court, plafond de lignes renvoyées ; chaque réponse cite les sources et la date de mise à jour ; aucun accès réseau sortant pour le modèle.
- **Export PPT** (M8.3) : le serveur MCP appelle l'export de M7 sur le modèle [`app/templates/modele_paris-saclay.pptx`](../app/templates/modele_paris-saclay.pptx).

## Modèle

Critères : licence Apache 2.0 (budget nul, usage institutionnel), qualité en français, appel d'outils fiable, tenue sur un seul serveur de l'Université.

| Rôle | Modèle | Mémoire | Pourquoi |
|---|---|---|---|
| **Retenu par défaut** | Ministral 3 14B Instruct (Mistral AI, décembre 2025) | environ 9 Go en Q4 ; 24 Go de VRAM en FP8 | Apache 2.0, appel de fonctions et sortie JSON natifs, éditeur français, modèle stable depuis un an, tient sur un GPU de 24 Go ([fiche](https://huggingface.co/mistralai/Ministral-3-14B-Instruct-2512)) |
| Challenger si un GPU de 48 Go est disponible | Qwen4-35B-A3B (Alibaba, 04/12/2026) | 36-37 Go avec le paquet Ollama par défaut, environ 24 Go en quantification compressée | Apache 2.0, MoE à 3 milliards de paramètres actifs (rapide), orienté agent ; trop récent pour être retenu sans essai ([annonce](https://x.com/Alibaba_Qwen/status/2128696912304062886)) |
| Écarté | Mistral Small 4 (119B, MoE) | au-delà d'un GPU unique | Trop lourd pour l'hébergement visé |

**Choix final par banc d'essai (M8.1)** : une vingtaine de questions de référence, dont la question DGSA « projets de recherche liés au handicap pour l'Université Paris-Saclay » (D-17), avec les réponses attendues tirées des vues `mart_*`. On retient le modèle qui appelle le bon outil avec les bons paramètres le plus souvent, à matériel donné. Les modèles ouverts évoluent vite : le tableau ci-dessus est à revoir au démarrage de M8.

## Point ouvert

Hébergement : quel serveur de l'Université (GPU, mémoire) accueillera Open WebUI et Ollama ? À confirmer avec la DSI avant M8 ; sans GPU, seul Ministral 3 14B (ou 8B) reste envisageable, avec des réponses plus lentes.
