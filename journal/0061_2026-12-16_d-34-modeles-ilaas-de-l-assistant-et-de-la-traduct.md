# 0061 · 2026-12-16 · D-34 : modèles ILaaS de l'assistant et de la traduction

- **Jalon / tâches** : M8 avancé (D-34), D-32 (libellés des thèmes)
- **Commit** : « D-34 : modèles ILaaS de l'assistant et de la traduction » (Journal: 0061)

## Contexte

Le porteur a créé le secret `ILAAS_API_KEY` dans Vercel (la route `/api/assistant` répond « disponible ») et dans GitHub. L'action `llm-modeles` (run 49781672233) liste les modèles ouverts par la clé : bge-m3, bge-reranker-v2-m3, gemma-4-31b, llama-3.1-8b, mistral-medium-latest, mistral-small-4-119b, qwen-3.8-27b.

## Réalisé

- Assistant : modèle par défaut `mistral-small-4-119b` ([`assistant.ts`](../app/src/lib/assistant.ts)). Il est réglable par la variable `ILAAS_MODELE`, sans toucher au code.
- Traduction des thèmes : `mistral-medium-latest` ([`themes.yaml`](../config/themes.yaml)).
- [S66](../docs/sources.md#s66) : liste des modèles et choix consignés.

## Décisions

Aucune `D-xx`. Choix d'exécution, à revoir au banc d'essai de M8.1 :
- famille Mistral pour le français ;
- modèle intermédiaire pour l'assistant, pour la rapidité ;
- modèle le plus capable pour la traduction, faite une seule fois.

## Sources consultées

- [S66](../docs/sources.md#s66).

## Points ouverts / suite

- `bge-m3`, le modèle de CRISalid prévu pour la seconde phase de D-32, est servi par ILaaS. Cette phase pourra passer par l'API au lieu d'un modèle local : à proposer au porteur.
- Essai de traduction (run 49781929109) à relire avant l'écriture.
