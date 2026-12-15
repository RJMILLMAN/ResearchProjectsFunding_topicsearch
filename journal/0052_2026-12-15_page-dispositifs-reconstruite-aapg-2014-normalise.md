# 0052 · 2026-12-15 · Page Dispositifs reconstruite, AAPG 2014 normalisé

- **Jalon / tâches** : M3.3 (page Dispositifs), D-29 (libellés des dispositifs)
- **Commit** : « Page Dispositifs reconstruite, AAPG 2014 normalisé » (Journal: 0052)

## Contexte

Demande du porteur (16/12/2026) : mettre la page Dispositifs au niveau des autres pages. Il demande des filtres, une synthèse, une recherche plein texte et un code cliquable vers la page Projets filtrée. Il signale aussi que l'« Appel à projets générique » et l'AAPG2014 sont le même dispositif, à normaliser.

La page lisait un fichier de référentiel construit au build, tous établissements confondus, sans filtre.

Le dispositif `ANR:DGDS/Appel à projets générique` (S09, publié sans année) ne compte que des projets de l'appel 2014 : 120 dans le périmètre, 819 dans la base. Le libellé annuel (« Appel à projets générique 2022 ») et le code AAPG ne commencent qu'en 2015.

## Réalisé

- **Normalisation AAPG 2014** :
  - le référentiel [`funding_instruments.csv`](../config/referentiels/funding_instruments.csv) range ce dispositif sous `ANR:DGDS/AAPG2014`, code `DGDS/AAPG2014` ;
  - son libellé brut « Appel à projets générique » reste celui qui sert à résoudre le code de la source (`instruments.resolve_code`), l'ingestion n'est donc pas touchée ;
  - la règle AAPG (D-29) en déduit « Appel à projets générique 2014 » ([`libelles_dispositifs.csv`](../config/referentiels/libelles_dispositifs.csv), 177 libellés) ;
  - [`referentiels.json`](../app/data/referentiels.json) est régénéré.

  En production, une transaction : création du dispositif `ANR:DGDS/AAPG2014`, report des 819 projets, retrait de l'ancien. Puis rafraîchissement de `app_recherche` et `analyze project`.

  Empreinte du référentiel en base après la transaction : 588 dispositifs, `1832cce678b5e4f80a938715a3c7ea03`, identique à celle calculée par `rpf referentiel dispositifs`.
- **Page Dispositifs** ([`page.tsx`](../app/src/app/dispositifs/page.tsx), [`TableDispositifs.tsx`](../app/src/app/dispositifs/TableDispositifs.tsx)) :
  - mêmes filtres que le tableau de bord ; la recherche plein texte porte sur les projets ;
  - synthèse : dispositifs publiés, familles, projets (dont sans dispositif publié), aide reçue ;
  - graphique des familles en bulles famille × année ou en barres ;
  - table des dispositifs de la sélection : recherche sans accents dans les libellés, codes, familles et programmes, filtre Financeur, tri par colonne, export CSV ; le code et le nombre de projets mènent à la page Projets filtrée sur le dispositif.

  Nouvelle requête `dispositifsSelection` ([`requetes.ts`](../app/src/lib/requetes.ts)). Caches renouvelés (`options-v4`, `vue-ensemble-v7`, `liste-v5`, `fiche-v5`), parce que les libellés ont changé. L'ancien explorateur statique est retiré.
- Contrôles : 101 tests du pipeline, `tsc`, `next build`, captures sur la base locale (recherche « gener », tri, bulles).
- Documentation : [`tableau-de-bord.md`](../docs/tableau-de-bord.md), [`app/README.md`](../app/README.md).

## Décisions

Aucune `D-xx`. Normalisation demandée par le porteur, conforme à la règle AAPG de D-29.

## Sources consultées

- [S09](../docs/sources.md#s09) (code « Appel à projets générique », année d'appel 2014 pour toutes les lignes).

## Points ouverts / suite

- Libellés encore bruts (« BLANC », « Blanc », « JCJC ») et deux écritures des actions Marie Skłodowska-Curie : à reprendre dans la table sourcée de D-29.
