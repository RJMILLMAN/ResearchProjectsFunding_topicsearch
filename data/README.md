# Données locales

Les sous-dossiers `raw/` et `staging/` sont produits par le pipeline et **ignorés par git** (voir [`.gitignore`](../.gitignore)).

| Dossier | Contenu |
|---|---|
| `raw/<source_id>/<AAAA-MM-JJ>/` | Réponses brutes des API et fichiers téléchargés |
| `staging/<source_id>.parquet` | Enregistrements au schéma commun ([`pipeline/src/rpf/models.py`](../pipeline/src/rpf/models.py)) |

Les sources et leurs URL sont décrites dans [`docs/sources.md`](../docs/sources.md).
