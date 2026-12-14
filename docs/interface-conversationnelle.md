# Interface conversationnelle (D-07, jalon M8)

Décision du porteur du 14/12/2026 : **Open WebUI auto-hébergé, modèle local servi par Ollama**, accès en lecture seule aux données. Ce document fixe le modèle et l'intégration retenus. Leur mise en œuvre reste au jalon M8, qui démarre après M7 (règle 1 de [`todo-list.md`](../todo-list.md)).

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
