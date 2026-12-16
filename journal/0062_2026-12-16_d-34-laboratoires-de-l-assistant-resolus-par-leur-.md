# 0062 · 2026-12-16 · D-34 : laboratoires de l'assistant résolus par leur nom

- **Jalon / tâches** : M8 avancé (D-34)
- **Commit** : « D-34 : laboratoires de l'assistant résolus par leur nom » (Journal: 0062)

## Contexte

Premier essai réel de l'assistant en production (`mistral-small-4-119b`) : « combien de projets européens pour le C2N et le LSCE depuis 2020 ? ».
- Le C2N, l'année et le financeur ont été bien choisis.
- Pour le LSCE (`LABO-200611689J`), le modèle a pris le code de SOLEIL (`LABO-200119741H`). Le code existait, donc le contrôle de l'adresse l'a accepté. Le modèle annonçait pourtant le LSCE dans son explication, si bien que l'erreur n'était visible que dans le formulaire.

Un modèle recopie mal des identifiants opaques (codes RNSR) ; il recopie bien des sigles.

Un autre essai, sur le handicap, a donné les bons filtres en 3 secondes : ANR, depuis 2018, rôle coordinateur, recherche « handicap ».

## Réalisé

- [`assistant.ts`](../app/src/lib/assistant.ts) : le modèle reçoit les sigles des laboratoires, les noms des ensembles et les libellés des dispositifs (code entre crochets), plus aucun code RNSR.
- L'application résout chaque nom vers son code par égalité exacte, sans accents ni casse. Un nom inconnu, ou partagé par deux structures, est écarté et signalé (« ambigu »), jamais rattaché au plus proche (règle du projet).
- **Résumé des filtres appliqués**, écrit par l'application à partir des codes retenus et non du texte du modèle. Il est affiché en tête de la réponse ; l'explication du modèle vient ensuite, présentée comme telle ([`Assistant.tsx`](../app/src/components/Assistant.tsx)).
- Essai local avec un faux service : laboratoire écrit en minuscules résolu, nom inconnu signalé, code de dispositif résolu, résumé juste.

## Décisions

Aucune.

## Sources consultées

- [S66](../docs/sources.md#s66).

## Points ouverts / suite

- Rejouer la question du C2N et du LSCE en production.
- Banc d'essai de M8.1 sur les modèles d'ILaaS, avec ce cas.
