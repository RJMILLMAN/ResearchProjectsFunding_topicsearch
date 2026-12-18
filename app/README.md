# Application : tableau de bord (Next.js sur Vercel)

Statut : **tableau de bord en ligne** (M3, en parallèle de M2 par D-23), à l'adresse publique https://projets-recherche-finances.vercel.app (D-09). Conception : [`../docs/tableau-de-bord.md`](../docs/tableau-de-bord.md).

L'application lit la base en lecture seule (rôle `rpf_app_lecture`, vues `app_*` de la [migration 0002](../db/migrations/0002_m31_vues_application.sql), variable `DATABASE_URL_LECTURE`). Si la base ne répond pas, la page d'accueil affiche les référentiels publics du dépôt, extraits dans [`data/referentiels.json`](data/referentiels.json) par [`../scripts/build_app_data.py`](../scripts/build_app_data.py) avec la grammaire des questions ([`../config/questions.yaml`](../config/questions.yaml)). Un test ([`../pipeline/tests/test_app_data.py`](../pipeline/tests/test_app_data.py)) vérifie que ce fichier est à jour et ne contient aucune table privée (S56, S57).

## Pages

| Page | Contenu | Jalon |
|---|---|---|
| `/` | Tableau de bord : présentation et bulles « i », formulaire simplifié (menu Périmètre arborescent, recherche avancée), graphique des périmètres institutionnels avec détail par établissement, chiffres clés (D-03, D-04), périmètre à 14 (D-27), graphiques au choix avec export PNG (années, financeurs, dispositifs, thématiques D-11, nœuds, laboratoires), proportions de méthode, vingt premiers projets ; assistant à venir (V2) en colonne de droite | M3.2 à M3.6 |
| `/projets` | Liste filtrée, paginée, recherche plein texte, chiffres et graphiques de la sélection ; `/projets/export` : CSV | M3.7 |
| `/projets/[id]` | Fiche projet sur le modèle ANR : mots-clés, chiffres clés, résumé, informations générales, consortium et répartition de l'aide, liens utiles (ANR, HAL, CORDIS, DOI), provenance | M3 |
| `/dispositifs` | Dispositifs de la sélection : mêmes filtres que le tableau de bord (recherche plein texte comprise), synthèse, familles en bulles (famille × année) ou en barres, table avec recherche dans les libellés, tri, export CSV ; le code mène à la page Projets filtrée | M3.3 |
| `/api/assistant` | Assistant (D-34) : `POST { question, page }` renvoie l'adresse filtrée proposée par le modèle ILaaS et contrôlée par `lireFiltres`, avec l'explication et les valeurs écartées ; plafond par jour ([migration 0008](../db/migrations/0008_d34_assistant_et_libelles_fr.sql)) ; `GET` dit si l'assistant est branché | M8 avancé |
| `/methode` | Périmètre, rattachement, organismes nationaux (D-21, proportions), compléments, période, limites | M3.6 |
| `/sources` | Sources, producteurs et licences (ODbL pour les données dérivées, D-20) | M3.6 |

Tous les filtres sont dans l'adresse de la page (`perimetre`, `debut`, `fin`, `financeur`, `dispositif`, `type`, `role`, `q`, `requete`, `confiance`, `thematique`, `theme`, `champ`, `av`, `page`) : [`src/lib/filtres.ts`](src/lib/filtres.ts), testé par [`src/lib/filtres.test.ts`](src/lib/filtres.test.ts). Interface en [Mantine](https://mantine.dev/) 9 (composants, thème, hooks), depuis le 16/12/2026 :

- **Charte** : [`src/charte/`](src/charte/) décrit l'établissement (nom, logos, couleur primaire et ses dix teintes, textes, couleurs des financeurs, police). Le thème Mantine ([`theme.ts`](src/charte/theme.ts)), les graphiques ([`couleurs.ts`](src/lib/couleurs.ts)) et les exports PowerPoint et Excel lisent ces valeurs. Pour un autre établissement (M9), on ajoute une charte sur le modèle de [`upsaclay.ts`](src/charte/upsaclay.ts) et on la désigne dans [`index.ts`](src/charte/index.ts).
- **Cadre** : en-tête, navigation (menu repliable sur téléphone) et pied de page dans [`Cadre/`](src/components/Cadre/Cadre.tsx) ; blocs de page communs (colonne de l'assistant, chiffres clés, grilles, avertissements) dans [`Blocs.tsx`](src/components/Blocs.tsx).
- **Composants** : formulaire [`Filtres.tsx`](src/components/Filtres.tsx) (listes déroulantes avec recherche sans accents), menu [`SelecteurPerimetre.tsx`](src/components/SelecteurPerimetre.tsx) (règles : [`perimetres.ts`](src/lib/perimetres.ts)), recherche avancée [`RechercheAvancee.tsx`](src/components/RechercheAvancee.tsx) (règles : [`avancee.ts`](src/lib/avancee.ts)), graphiques [`Graphique/`](src/components/Graphique/Graphique.tsx) (dessin SVG maison conservé, réglages et exports en composants Mantine), bulles [`Info/`](src/components/Info/Info.tsx), boîte d'export [`BoiteExport.tsx`](src/components/BoiteExport.tsx), emplacement de l'assistant [`AssistantAVenir.tsx`](src/components/AssistantAVenir.tsx).
- **Assistant** : [`Assistant.tsx`](src/components/Assistant.tsx) dans la colonne de droite, logique dans [`assistant.ts`](src/lib/assistant.ts). Variables : `ILAAS_API_KEY` (secret, créé par le porteur), `ILAAS_MODELE`, `ASSISTANT_QUOTA_JOUR`, `ILAAS_URL` ([`.env.example`](../.env.example)). Sans clé, l'encart garde son texte d'attente.
- **Règles** : styles de Mantine chargés dans une couche CSS (`styles.layer.css`), un module CSS par composant, pas de feuille globale (sauf deux lignes). Dans une page serveur, les liens internes passent par [`LienInterne.tsx`](src/components/LienInterne.tsx) et les tableaux par les composants à plat (`TableTr`, `TableTd`…) : Next.js refuse les fonctions et les composants composés (`Table.Tr`) passés d'une page serveur à un composant client.

## Développement

```bash
cd app && npm ci && npm test           # tests des filtres, des périmètres, de la recherche avancée, sans codes
DATABASE_URL_LECTURE=... npx next dev  # http://localhost:3000 ; sans la variable, accueil sur les référentiels
python ../scripts/build_app_data.py    # après une modification des référentiels ou de config/questions.yaml
```

Vercel : dossier racine `app`, préréglage Next.js (réglages du projet, 15/12/2026). La CI construit l'application à chaque push ([`../.github/workflows/ci.yml`](../.github/workflows/ci.yml)).

## Contraintes

- Lecture seule sur la base : rôle `rpf_app_lecture` créé par la migration, mot de passe fixé par le porteur (l'agent ne manipule pas les mots de passe) ; chaîne de connexion jamais affichée ni journalisée ([`src/lib/db.ts`](src/lib/db.ts)) ; requêtes paramétrées seulement.
- Aucune clé d'API payante.
- Pas de données nominatives de chercheurs ; pas de table privée du périmètre.
- Modèle PowerPoint institutionnel : [`templates/`](templates/README.md) (D-08).
