# 0040 · 2026-12-15 · Libellés S61 appliqués

- **Jalon / tâches** : M3.3, D-29 ([`todo-list.md`](../todo-list.md))
- **Commit** : « Libellés S61 appliqués », pied `Journal: 0040`

## Contexte

Seconde exécution de l'action `libelles-s61` (exécution 49567674389), réussie. Le lexique S61 compte 158 actions, et les 158 se rapprochent d'un des 166 codes PIA du référentiel.

## Réalisé

- [`libelles_dispositifs.csv`](../config/referentiels/libelles_dispositifs.csv) contient 176 libellés : 12 par la règle AAPG, 6 tirés de la table sourcée, 158 du lexique S61. La table a été relue dans le journal de l'exécution, puis versionnée telle quelle. Exemples : « Laboratoires d'excellence (LABX) », « Initiative d'excellence (IDEX) », « Instituts Hospitalo-Universitaires B (IBHU) ».
- Les 8 codes absents de S61 gardent leur code : ACVT, APCC, AUTO, CAMP, CARN, F2II, FTAP, SACL. CAMP (290 projets) et SACL sont les plus fréquents ; il faudra une source pour les nommer.
- Production : les 158 libellés sont appliqués par une mise à jour ciblée. Une première empreinte différait, à cause d'une faute de recopie de l'agent dans un libellé (SATT, accent manquant). La faute est corrigée, et l'empreinte du référentiel en base est égale à celle du script : `6df1ec411092db8e1525f103791851f0`, 588 dispositifs.
- Contrôle sur la page publique :
  - libellés S61 et AAPG affichés avec leur code ;
  - recherche « imagerie médicale » : 40 projets triés par pertinence ;
  - recherche « handicap » : 26 projets.

## Décisions

- Aucune nouvelle. Application de D-29.

## Sources consultées

- Lexique des actions France 2030 (S61) : https://data.anr.fr/pages/fr-30-liste-actions/

## Points ouverts / suite

- **Méthode** : charger les référentiels en base par GitHub Actions (action dédiée, script de `rpf referentiel …` exécuté avec contrôle d'empreinte) plutôt que par recopie de l'agent dans le connecteur Neon. C'est proposé au parking lot.
- Le cache de l'application (une heure) peut afficher d'anciens libellés sur certaines vues jusqu'à son expiration.
- Codes PIA sans libellé : CAMP, SACL et 6 autres, à nommer si une source de l'ANR se trouve.
