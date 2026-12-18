// Requêtes du tableau de bord sur les vues app_* (migration 0002). Toutes paramétrées, toutes filtrées par la barre commune.
// Unité de compte (D-03, 15/12/2026) : projets distincts en tête, participations du périmètre à côté.
// Montant (D-04, 15/12/2026) : aide reçue par les participations du périmètre, avec son taux de couverture.
// Périmètre à 14 (D-27, 15/12/2026) : le grand établissement, centres des organismes nationaux du site comptés à part.
import { inflateRawSync } from "node:zlib";
import { unstable_cache } from "next/cache";
import { requete } from "./db";
import { estGrandEtablissement, ROLES, type Filtres, type Options } from "./filtres";
import { expression, sansLibelles, type LigneAvancee } from "./avancee";
import { BASE_GE_UA, NOEUD_UA, PERIMETRES, vueGraphique, type LienLabo, type VueGraphique } from "./perimetres";
import { REQUETES } from "./thematiques";

export const ETAB = "UPSACLAY"; // seul établissement chargé avant M9 (D-12)
const CACHE = { revalidate: 3600 }; // données modifiées seulement à l'ingestion

// Recherche (D-30) : index plein texte de app_recherche (français et anglais, sans accents), et pour un mot seul
// d'au moins 4 caractères, acronyme approché par trigrammes (fautes de frappe).
const REQUETE_TEXTE = `(websearch_to_tsquery('rpf_fr', $9::text) || websearch_to_tsquery('rpf_en', $9::text))`;
const CORRESPONDANCE = `(r.document @@ ${REQUETE_TEXTE}
  or (length($9::text) >= 4 and $9::text !~ '\\s' and r.acronyme % lower(rpf_unaccent($9::text))))`;
const PERTINENCE = `case when $9::text is null then 0
  else ts_rank_cd(r.document, ${REQUETE_TEXTE}) + similarity(r.acronyme, lower(rpf_unaccent($9::text))) end`;

// $1 établissement, $2 périmètre (échelles ou nœuds, tableau), $3 rôles, $4 début, $5 fin, $6 financeurs, $7 dispositifs, $8 types, $9 texte,
// $12 thématique publiée, $13 thème OpenAlex, $14 champ OpenAlex (clics sur les graphiques) ;
// $10 requête thématique versionnée (D-17, M3.7), projets calculés par le pipeline (rpf requetes appliquer, vue
// app_requete_projet, migration 0009) avec les règles du rapport de couverture, $11 confiance haute seule
const CLAUSE_REQUETE = `and ($10::text is null or p.project_id in (select q.project_id from app_requete_projet q
       where q.query_code = $10 and (not $11::boolean or q.confiance = 'haute')))`;
// Sans thème, la clause ne nomme pas la vue : les pages restent servies tant que la migration 0009 n'est pas appliquée
const CLAUSE_NEUTRE = "and ($10::text is null and $11::boolean is not null)";

const FILTRE_PROJET = `
  ($4::int is null or p.call_year >= $4) and ($5::int is null or p.call_year <= $5)
  and ($6::text[] is null or p.funder_id = any($6::text[]))
  and ($7::text[] is null or p.instrument_id = any($7::text[]) or p.instrument_parent_id = any($7::text[]))
  and ($8::text[] is null or p.instrument_detail = any($8::text[]))
  and ($9::text is null or p.project_id in (select r.project_id from app_recherche r where ${CORRESPONDANCE}))
  ${CLAUSE_REQUETE}
  and ($12::text is null or $12::text = any(p.funder_classification))
  and ($13::text is null or p.project_id in (select t.project_id from app_theme_projet t where t.topic_id = $13))
  and ($14::text is null or p.project_id in (select t.project_id from app_theme_projet t where t.field = $14))
  and ($15::text[] is null or p.project_id = any($15::text[]))`;

const SELECTION = `
with part as (
  select pp.project_id, pp.participation_id, pp.role, pp.funded_amount, pp.aide_a_defaut, pp.resolution_method,
         pp.node_code, pp.scale_code, pp.org_id
  from app_participation_perimetre pp
  where pp.establishment_code = $1 and (pp.scale_code = any($2::text[]) or pp.node_code = any($2::text[]))
    and ($3::text[] is null or pp.role = any($3::text[]))
),
proj as (
  select p.* from app_projet p
  where p.project_id in (select project_id from part) and ${FILTRE_PROJET}
),
partsel as (
  select distinct participation_id, project_id, role, funded_amount, aide_a_defaut from part
  where project_id in (select project_id from proj)
)`;

// Toutes les requêtes filtrées passent par ici (paramètres de parametres(f), $10 : thème)
function filtree<T>(sql: string, p: unknown[]): Promise<T[]> {
  return requete<T>(p[9] == null ? sql.replaceAll(CLAUSE_REQUETE, CLAUSE_NEUTRE) : sql, p);
}

const vide = (a: string[]) => (a.length ? a : null);

// Code brut du dispositif tel que publié par la source (affiché à côté du libellé, D-29)
const CODE_BRUT = `case when d.code like '%/%' then split_part(d.code, '/', 2) else d.code end`;

// Recherche avancée (lib/avancee.ts) : projets retenus, calculés une fois par jeu de lignes et mis en cache ; les
// textes sont mis en minuscules une seule fois (CTE matérialisée), les motifs passent en paramètre
async function projetsAvancesBruts(lignes: LigneAvancee[]): Promise<string[]> {
  const { sql, motifs } = expression(lignes);
  const r = await requete<{ project_id: string }>(
    `with x as materialized (
       select p.project_id, lower(concat_ws(' ', p.title, p.title_en)) as t, lower(array_to_string(p.keywords, ' ')) as k,
              lower(concat_ws(' ', p.abstract, p.abstract_en)) as r
       from app_projet p)
     select project_id from x where ${sql}`,
    [motifs],
  );
  return r.map((x) => x.project_id);
}
const projetsAvancesCache = unstable_cache((_cle: string, lignes: LigneAvancee[]) => projetsAvancesBruts(lignes), ["avancee-v1"], CACHE);
const projetsAvances = (f: Filtres) =>
  f.avancee.length ? projetsAvancesCache(JSON.stringify(sansLibelles(f.avancee)), f.avancee) : Promise.resolve(null);

async function parametres(f: Filtres): Promise<unknown[]> {
  const ids = await projetsAvances(f);
  return parametresSans(f, ids);
}

function parametresSans(f: Filtres, ids: string[] | null): unknown[] {
  return [
    ETAB,
    f.perimetre,
    vide(f.role.map((r) => ROLES[r])),
    f.debut,
    f.fin,
    vide(f.financeur),
    vide(f.dispositif),
    vide(f.type),
    f.q || null,
    f.requete || null,
    f.confiance === "haute",
    f.thematique || null,
    f.theme || null,
    f.champ || null,
    ids,
  ];
}

// Clé de cache : les filtres sans la page
const cle = (f: Filtres) => JSON.stringify({ ...f, page: 0 });

// ---------- Options de la barre de filtres ----------

export type Noeud = { node_code: string; scale_code: string; scale_label: string; sort_order: number; label: string; parent_code: string | null };
export type OptionDispositif = { id: string; label: string; code: string; programme: string | null; niveau: "programme" | "dispositif" };
export type OptionsAffichage = {
  noeuds: Noeud[];
  liens: LienLabo[]; // nœuds de périmètre et de détail de chaque laboratoire (migration 0010)
  financeurs: { funder_id: string; name: string }[];
  dispositifs: OptionDispositif[];
  types: string[];
  requetesActives: boolean;
};

export const optionsAffichage = unstable_cache(
  async (): Promise<OptionsAffichage> => {
    const [noeuds, financeurs, dispositifs, types, vueRequetes, vueLiens] = await Promise.all([
      requete<Noeud>(
        `select node_code, scale_code, scale_label, sort_order, label, parent_code from app_noeud
         where establishment_code = $1 order by sort_order, scale_code, label`,
        [ETAB],
      ),
      requete<{ funder_id: string; name: string }>(
        `select f.funder_id, f.name from app_financeur f
         where f.funder_id in (select distinct funder_id from app_projet) order by f.name`,
      ),
      requete<OptionDispositif>(
        `with utilises as (
           select distinct instrument_id as id from app_projet where instrument_id is not null
           union select distinct instrument_parent_id from app_projet where instrument_parent_id is not null)
         select d.instrument_id as id, d.label, ${CODE_BRUT} as code, d.programme,
                case when d.parent_id is null or d.instrument_id in (select instrument_parent_id from app_projet) then 'programme' else 'dispositif' end as niveau
         from app_dispositif d join utilises u on u.id = d.instrument_id
         order by d.programme nulls last, niveau desc, d.label`,
      ),
      requete<{ t: string }>(
        `select distinct instrument_detail as t from app_projet where instrument_detail is not null order by 1`,
      ),
      // Thèmes versionnés servis seulement si la vue existe (migration 0009) ; sinon le filtre est ignoré
      requete<{ ok: boolean }>(`select to_regclass('public.app_requete_projet') is not null as ok`),
      requete<{ ok: boolean }>(`select to_regclass('public.app_noeud_laboratoire') is not null as ok`),
    ]);
    // Menu arborescent : liens des laboratoires servis seulement si la vue existe (migration 0010)
    const liens = vueLiens[0]?.ok
      ? await requete<LienLabo>(`select labo_code, parent_code from app_noeud_laboratoire where establishment_code = $1 order by 1, 2`, [ETAB])
      : [];
    return { noeuds, liens, financeurs, dispositifs, types: types.map((r) => r.t), requetesActives: vueRequetes[0]?.ok === true };
  },
  ["options-v7"],
  CACHE,
);

// Recherche avancée longue (requête versionnée modifiée) : JSON compressé (deflate brut, base64url) ; 256 Ko au plus
function decompresser(s: string): string {
  return inflateRawSync(Buffer.from(s, "base64url"), { maxOutputLength: 256 * 1024 }).toString("utf8");
}

export function versOptions(o: OptionsAffichage): Options {
  const scales = new Set(o.noeuds.map((n) => n.scale_code));
  return {
    perimetres: new Set([...scales, ...o.noeuds.map((n) => n.node_code)]),
    financeurs: new Set(o.financeurs.map((x) => x.funder_id)),
    dispositifs: new Set(o.dispositifs.map((x) => x.id)),
    types: new Set(o.types),
    requetes: new Set(o.requetesActives ? REQUETES.map((r) => r.code) : []),
    decompresser,
  };
}

// ---------- Vue d'ensemble ----------

export type Chiffres = {
  n_projets: number;
  n_participations: number;
  aide_recue: number | null;
  n_part_aide: number;
  aide_a_defaut: number | null; // D-33 : montant de scanR repris quand le financeur n'en publie pas (PIA)
  n_financeurs: number;
  n_dispositifs: number;
};
export type Ligne = { cle: string; libelle: string; code?: string | null; groupe?: string | null; niveau?: number; n_projets: number; n_participations?: number; aide?: number | null; n_aide?: number };
export type Serie = { annee: number; funder_id: string; n: number };
// Famille de dispositifs (libellé sans année : « Appel à projets générique » pour AAPG2014 à AAPG2026) par année
export type Famille = { famille: string; groupe: string; annee: number | null; n_projets: number; ids: string[] };
export type VueEnsemble = {
  chiffres: Chiffres;
  series: Serie[];
  centres: number | null;
  annees: Ligne[];
  financeurs: Ligne[];
  dispositifs: Ligne[];
  thematiques: Ligne[];
  noeuds: Ligne[];
  noeudsDetail: Ligne[]; // vue de base : périmètres et leurs établissements, organismes ou facultés (interrupteur)
  vuePerimetres: VueGraphique; // vue de base ou détail d'un périmètre (perimetres.ts)
  laboratoires: Ligne[];
  familles: Famille[];
  // D-32 : thèmes des projets (taxonomie OpenAlex), au plus trois par projet
  themes: { cle: string; libelle: string; groupe: string; champ: string; n_projets: number }[];
  champs: { cle: string; libelle: string; groupe: string; n_projets: number }[];
  classes: number;
  methode: { alias_seul: number; ua_seule: number; revue: { motif: string; n_participations: number; n_projets: number }[] };
  miseAJour: string | null;
};

// Graphique des périmètres. Vue de base : six barres, quel que soit le périmètre choisi (le grand établissement, avec
// et sans les universités associées, ses trois périmètres et les universités associées seules, demande du porteur du
// 18/12/2026), sur les projets des autres filtres. Vue détaillée : le périmètre et ses établissements, organismes ou
// facultés, ou les périmètres présents, dans la sélection.
const LIBELLES_BASE: [string, string][] = [
  ["GE", "Grand établissement"],
  ["GE,UA", "Grand établissement et universités partenaires"],
  ["GE-ORGANISMES-PARTENAIRES", "Organismes de recherche partenaires"],
  ["GE-ETABLISSEMENTS-COMPOSANTES", "Établissements composantes"],
  ["GE-PERIMETRE-COMPOSANTES", "Périmètre composantes"],
  [NOEUD_UA, "Universités associées"],
];

type Perimetres = { noeuds: Ligne[]; detail: Ligne[] };

async function requetePerimetres(vue: VueGraphique, o: OptionsAffichage, p: unknown[]): Promise<Perimetres> {
  if (vue.type === "base") {
    const lignes = await filtree<{ cle: string; n: number }>(
      `${SELECTION},
       partb as (
         select pp.project_id, pp.node_code, pp.scale_code from app_participation_perimetre pp
         where pp.establishment_code = $1 and pp.scale_code = any($16::text[])
           and ($3::text[] is null or pp.role = any($3::text[]))),
       pb as (select * from partb where project_id in (
         select p.project_id from app_projet p where p.project_id in (select project_id from partb) and ${FILTRE_PROJET}))
       select 'GE' as cle, count(distinct project_id)::int as n from pb where scale_code = 'GE'
       union all select 'GE,UA', count(distinct project_id)::int from pb where scale_code in ('GE', 'UA')
       union all select node_code, count(distinct project_id)::int from pb group by node_code`,
      [...p, [...BASE_GE_UA, "ENT"]],
    );
    const n = new Map(lignes.map((l) => [l.cle, l.n]));
    const lib = new Map(o.noeuds.map((x) => [x.node_code, x.label]));
    const ligne = (cle: string, libelle: string, niveau = 0): Ligne => ({ cle, libelle, groupe: null, n_projets: n.get(cle) ?? 0, niveau });
    const enfants = (parent: string, niveau: number) =>
      o.noeuds
        .filter((x) => x.parent_code === parent)
        .map((x) => ligne(x.node_code, x.label, niveau))
        .sort((a, b) => b.n_projets - a.n_projets || a.libelle.localeCompare(b.libelle, "fr"));
    // Par nombre de projets (demande du porteur du 17/12/2026), comme les autres graphiques
    const noeuds = LIBELLES_BASE.map(([cle, libelle]) => ligne(cle, libelle)).sort((a, b) => b.n_projets - a.n_projets);
    // Détail (interrupteur du graphique) : chaque périmètre suivi de ses établissements, organismes ou facultés,
    // par nombre de projets ; les universités associées ont leur barre et leurs deux universités
    const detail = noeuds.flatMap((l) => (l.cle === "GE" || l.cle === "GE,UA" ? [l] : [l, ...enfants(l.cle, 1)]));
    return { noeuds, detail };
  }
  const groupes = [...PERIMETRES, NOEUD_UA];
  const codes =
    vue.type === "groupe"
      ? [vue.groupe, ...o.noeuds.filter((n) => n.parent_code === vue.groupe).map((n) => n.node_code)]
      : [...groupes, ...o.noeuds.filter((n) => n.parent_code && groupes.includes(n.parent_code)).map((n) => n.node_code)];
  const lignes = await filtree<Ligne>(
    `${SELECTION}
     select n.node_code as cle, n.label as libelle, null as groupe, count(distinct pp.project_id)::int as n_projets
     from app_participation_perimetre pp join app_noeud n
       on n.establishment_code = pp.establishment_code and n.node_code = pp.node_code
     where pp.establishment_code = $1 and pp.node_code = any($16::text[])
       and pp.project_id in (select project_id from proj)
       and ($3::text[] is null or pp.role = any($3::text[]))
     group by n.node_code, n.label
     order by 4 desc, 2`,
    [...p, codes],
  );
  if (vue.type === "groupe") return { noeuds: lignes, detail: [] };
  // Plusieurs périmètres : les périmètres présents, et en détail leurs établissements, organismes ou facultés
  const parent = new Map(o.noeuds.map((n) => [n.node_code, n.parent_code]));
  const noeuds = lignes.filter((l) => groupes.includes(l.cle));
  const detail = noeuds.flatMap((g) => [
    { ...g, niveau: 0 },
    ...lignes.filter((l) => parent.get(l.cle) === g.cle).map((l) => ({ ...l, niveau: 1 })),
  ]);
  return { noeuds, detail };
}

async function vueEnsembleBrute(f: Filtres): Promise<VueEnsemble> {
  const p = await parametres(f);
  const q = <T>(sql: string) => filtree<T>(`${SELECTION} ${sql}`, p);
  const o = await optionsAffichage();
  const vuePerimetres = vueGraphique(f.perimetre, o.noeuds, o.liens);
  const [chiffres, centres, annees, financeurs, dispositifs, thematiques, noeuds, laboratoires, methode, revue, maj, series, familles, themes, champs, classes] =
    await Promise.all([
      q<Chiffres>(`select (select count(*) from proj)::int as n_projets,
                          (select count(*) from partsel)::int as n_participations,
                          (select sum(funded_amount)::float8 from partsel) as aide_recue,
                          (select count(funded_amount) from partsel)::int as n_part_aide,
                          (select sum(funded_amount)::float8 from partsel where aide_a_defaut) as aide_a_defaut,
                          (select count(distinct funder_id) from proj)::int as n_financeurs,
                          (select count(distinct instrument_id) from proj)::int as n_dispositifs`),
      estGrandEtablissement(f)
        ? q<{ n: number }>(`select count(distinct cs.project_id)::int as n
             from app_centre_site cs join app_projet p on p.project_id = cs.project_id
             where cs.establishment_code = $1 and ($3::text[] is null or cs.role = any($3::text[]))
               and cs.project_id not in (select project_id from proj) and ${FILTRE_PROJET}`)
        : Promise.resolve(null),
      q<Ligne>(`select p.call_year::text as cle, p.call_year::text as libelle, count(distinct p.project_id)::int as n_projets,
                  sum(s.funded_amount)::float8 as aide
                from proj p left join partsel s on s.project_id = p.project_id
                where p.call_year is not null group by 1 order by 1`),
      q<Ligne>(`select p.funder_id as cle, coalesce(fi.name, p.funder_id) as libelle, count(distinct p.project_id)::int as n_projets,
                  (select count(*) from partsel s join proj p2 on p2.project_id = s.project_id where p2.funder_id = p.funder_id)::int as n_participations,
                  (select sum(s.funded_amount) from partsel s join proj p2 on p2.project_id = s.project_id where p2.funder_id = p.funder_id)::float8 as aide,
                  (select count(s.funded_amount) from partsel s join proj p2 on p2.project_id = s.project_id where p2.funder_id = p.funder_id)::int as n_aide
                from proj p left join app_financeur fi on fi.funder_id = p.funder_id
                group by p.funder_id, fi.name order by 3 desc`),
      q<Ligne>(`select coalesce(p.instrument_id, '') as cle, coalesce(d.label, 'Dispositif non publié') as libelle,
                  ${CODE_BRUT} as code,
                  coalesce(d.programme, fi.name, p.funder_id) as groupe, count(*)::int as n_projets
                from proj p left join app_dispositif d on d.instrument_id = p.instrument_id
                left join app_financeur fi on fi.funder_id = p.funder_id
                group by 1, 2, 3, 4 order by 5 desc, 2 limit 15`),
      q<Ligne>(`select p.funder_id || '|' || coalesce(c.classe, '') as cle,
                  coalesce(nullif(regexp_replace(rtrim(trim(c.classe), '* '),
                                                 '^(\\S+) : [0-9]{4}( - [0-9]{4})? - ', '\\1 · '), ''), 'Non classé') as libelle,
                  p.funder_id as groupe, count(distinct p.project_id)::int as n_projets
                from proj p left join lateral unnest(p.funder_classification) as c(classe) on true
                group by 1, 2, 3 order by 4 desc, 2`),
      requetePerimetres(vuePerimetres, o, p),
      q<Ligne>(`select n.node_code as cle, n.label as libelle, p.funder_id as groupe,
                  count(distinct pp.project_id)::int as n_projets
                from app_participation_perimetre pp join app_noeud n
                  on n.establishment_code = pp.establishment_code and n.node_code = pp.node_code
                join proj p on p.project_id = pp.project_id
                where pp.establishment_code = $1 and pp.scale_code = 'LABO'
                  and ($3::text[] is null or pp.role = any($3::text[]))
                group by 1, 2, 3 order by 4 desc, 2`),
      q<{ alias_seul: number; ua_seule: number }>(`select
                  count(*) filter (where alias_seul)::int as alias_seul, count(*) filter (where ua_seule)::int as ua_seule
                from (select pp.project_id, bool_and(pp.resolution_method = 'alias_auto') as alias_seul,
                             bool_and(pp.org_id like 'siren:%' and pp.node_code in ('UA-UNIVERSITES-ASSOCIEES', 'UA-UVSQ', 'UA-UEVE')) as ua_seule
                      from part pp
                      where pp.project_id in (select project_id from proj)
                      group by 1) g`),
      requete<{ motif: string; n_participations: number; n_projets: number }>(
        `select motif, n_participations::int, n_projets::int from app_revue_compte order by motif`,
      ),
      requete<{ d: string | null }>(`select to_char(derniere_ingestion at time zone 'Europe/Paris', 'DD/MM/YYYY') as d from app_mise_a_jour`),
      q<Serie>(`select call_year as annee, funder_id, count(*)::int as n from proj
                where call_year is not null group by 1, 2 order by 1, 2`),
      q<Famille>(`select coalesce(regexp_replace(d.label, '\\s+(19|20)[0-9]{2}$', ''), 'Dispositif non publié') as famille,
                  p.funder_id as groupe, p.call_year as annee, count(*)::int as n_projets,
                  array_agg(distinct p.instrument_id) filter (where p.instrument_id is not null) as ids
                from proj p left join app_dispositif d on d.instrument_id = p.instrument_id
                group by 1, 2, 3 order by 1, 3`),
      q<VueEnsemble["themes"][number]>(`select t.topic_id as cle, coalesce(t.label_fr, t.label) as libelle, t.domain as groupe, t.field as champ,
                  count(distinct p.project_id)::int as n_projets
                from proj p join app_theme_projet t on t.project_id = p.project_id
                group by 1, 2, 3, 4 order by 5 desc, 2 limit 400`),
      q<VueEnsemble["champs"][number]>(`select t.field as cle, t.field as libelle, t.domain as groupe,
                  count(distinct p.project_id)::int as n_projets
                from proj p join app_theme_projet t on t.project_id = p.project_id
                group by 1, 2, 3 order by 4 desc, 2`),
      q<{ n: number }>(`select count(distinct t.project_id)::int as n from proj p join app_theme_projet t on t.project_id = p.project_id`),
    ]);
  return {
    chiffres: chiffres[0],
    series,
    centres: centres ? centres[0].n : null,
    annees,
    financeurs,
    dispositifs,
    thematiques,
    noeuds: noeuds.noeuds,
    noeudsDetail: noeuds.detail,
    vuePerimetres,
    laboratoires,
    familles: familles.map((x) => ({ ...x, ids: x.ids ?? [] })),
    themes,
    champs,
    classes: classes[0]?.n ?? 0,
    methode: { ...methode[0], revue },
    miseAJour: maj[0]?.d ?? null,
  };
}

const vueEnsembleCache = unstable_cache((_cle: string, f: Filtres) => vueEnsembleBrute(f), ["vue-ensemble-v15"], CACHE);
export const vueEnsemble = (f: Filtres) => vueEnsembleCache(cle(f), f);

// ---------- Dispositifs de la sélection ----------

export type LigneDispositif = {
  id: string; // instrument_id, vide pour « Dispositif non publié »
  libelle: string;
  code: string | null;
  famille: string;
  financeur: string;
  programme: string;
  debut: number | null;
  fin: number | null;
  n_projets: number;
  n_participations: number;
  aide: number | null;
};

async function dispositifsBrute(f: Filtres): Promise<LigneDispositif[]> {
  return filtree<LigneDispositif>(
    `${SELECTION}, pa as (select s.project_id, count(*) as n, sum(s.funded_amount) as aide from partsel s group by 1)
     select coalesce(p.instrument_id, '') as id, coalesce(d.label, 'Dispositif non publié') as libelle,
            ${CODE_BRUT} as code,
            coalesce(regexp_replace(d.label, '\\s+(19|20)[0-9]{2}$', ''), 'Dispositif non publié') as famille,
            p.funder_id as financeur, coalesce(d.programme, fi.name, p.funder_id) as programme,
            min(p.call_year) as debut, max(p.call_year) as fin, count(*)::int as n_projets,
            coalesce(sum(pa.n), 0)::int as n_participations, sum(pa.aide)::float8 as aide
     from proj p
     left join pa on pa.project_id = p.project_id
     left join app_dispositif d on d.instrument_id = p.instrument_id
     left join app_financeur fi on fi.funder_id = p.funder_id
     group by p.instrument_id, d.label, d.code, d.programme, fi.name, p.funder_id
     order by n_projets desc, libelle`,
    await parametres(f),
  );
}

const dispositifsCache = unstable_cache((_cle: string, f: Filtres) => dispositifsBrute(f), ["dispositifs-v1"], CACHE);
export const dispositifsSelection = (f: Filtres) => dispositifsCache(cle(f), f);

// Blocs du thème versionné (diapositive « Classement des projets par thématiques » du PowerPoint, demande du porteur
// du 18/12/2026) : projets de la sélection par bloc de la requête, un projet pouvant relever de plusieurs blocs. Les
// blocs viennent du calcul du pipeline (app_requete_projet, colonne blocs). Sans thème : aucune ligne.
export type LigneBloc = { code: string; n_projets: number };

async function blocsBruts(f: Filtres): Promise<LigneBloc[]> {
  if (!f.requete) return [];
  return filtree<LigneBloc>(
    `${SELECTION}
     select b as code, count(distinct p.project_id)::int as n_projets
     from proj p join app_requete_projet q on q.project_id = p.project_id and q.query_code = $10
     cross join lateral unnest(q.blocs) as b
     group by b order by 2 desc, 1`,
    await parametres(f),
  );
}

const blocsCache = unstable_cache((_cle: string, f: Filtres) => blocsBruts(f), ["blocs-v1"], CACHE);
export const blocsSelection = (f: Filtres) => blocsCache(cle(f), f);

// ---------- Liste ----------

export const PAR_PAGE = 50;

export type LigneProjet = {
  project_id: string;
  acronym: string | null;
  title: string | null;
  funder_id: string;
  dispositif: string | null;
  dispositif_code: string | null;
  instrument_detail: string | null;
  call_year: number | null;
  roles: string;
  aide_recue: number | null;
  laboratoires?: string | null; // export seulement
};

const COLONNES_LISTE = `p.project_id, p.acronym, p.title, p.funder_id, d.label as dispositif, ${CODE_BRUT} as dispositif_code,
  p.instrument_detail, p.call_year,
  (select string_agg(distinct s.role, ', ') from partsel s where s.project_id = p.project_id) as roles,
  (select sum(s.funded_amount)::float8 from partsel s where s.project_id = p.project_id) as aide_recue`;

async function listeBrute(f: Filtres, page: number) {
  const p = await parametres(f);
  const [lignes, total] = await Promise.all([
    filtree<LigneProjet>(
      `${SELECTION} select ${COLONNES_LISTE} from proj p left join app_dispositif d on d.instrument_id = p.instrument_id
       left join app_recherche r on r.project_id = p.project_id
       order by ${PERTINENCE} desc, p.call_year desc nulls last, p.project_id limit ${PAR_PAGE} offset $16`,
      [...p, (page - 1) * PAR_PAGE],
    ),
    filtree<{ n: number }>(`${SELECTION} select count(*)::int as n from proj`, p),
  ]);
  return { lignes, total: total[0].n };
}

const listeCache = unstable_cache((_cle: string, f: Filtres, page: number) => listeBrute(f, page), ["liste-v6"], CACHE);
export const liste = (f: Filtres) => listeCache(cle(f), f, f.page);

export const EXPORT_MAX = 10000;
// Export : colonne des laboratoires du périmètre qui participent au projet (demande du porteur du 18/12/2026), libellés
// des nœuds LABO des participations retenues ; vide quand le projet ne tient au périmètre que par un établissement
const COLONNE_LABOS = `(select string_agg(distinct n.label, ', ' order by n.label)
    from app_participation_perimetre pl join app_noeud n on n.establishment_code = pl.establishment_code and n.node_code = pl.node_code
    where pl.establishment_code = $1 and pl.scale_code = 'LABO'
      and pl.participation_id in (select s.participation_id from partsel s where s.project_id = p.project_id)) as laboratoires`;

export async function listeExport(f: Filtres): Promise<LigneProjet[]> {
  return filtree<LigneProjet>(
    `${SELECTION} select ${COLONNES_LISTE}, ${COLONNE_LABOS} from proj p left join app_dispositif d on d.instrument_id = p.instrument_id
     left join app_recherche r on r.project_id = p.project_id
     order by ${PERTINENCE} desc, p.call_year desc nulls last, p.project_id limit ${EXPORT_MAX}`,
    await parametres(f),
  );
}

// ---------- Fiche projet ----------

export type Fiche = {
  projet: {
    project_id: string; funder_id: string; financeur: string | null; acronym: string | null; title: string | null; title_en: string | null;
    abstract: string | null; dispositif: string | null; dispositif_code: string | null; programme: string | null; instrument_detail: string | null;
    call_year: number | null; start_date: string | null; end_date: string | null; aide_totale: number | null; cout_total: number | null;
    grant_doi: string | null; funder_classification: string[] | null; keywords: string[] | null; abstract_en: string | null;
  };
  themes: { label: string; label_en: string | null; subfield: string | null; field: string | null; score: number; rang: number }[];
  participations: {
    organisation: string; role: string | null; funded_amount: number | null; perimetre: boolean; source_ids: string[] | null;
    laboratoires: string | null; aide_source_defaut: string | null;
  }[];
  sources: { source_id: string; source_record_id: string; fetched_at: string }[];
  centre: boolean;
};

async function ficheBrute(id: string): Promise<Fiche | null> {
  const [projet, participations, sources, centre, themes] = await Promise.all([
    requete<Fiche["projet"]>(
      `select p.project_id, p.funder_id, fi.name as financeur, p.acronym, p.title, p.title_en, p.abstract,
              d.label as dispositif, ${CODE_BRUT} as dispositif_code, d.programme, p.instrument_detail, p.call_year,
              to_char(p.start_date, 'DD/MM/YYYY') as start_date, to_char(p.end_date, 'DD/MM/YYYY') as end_date,
              p.aide_totale::float8 as aide_totale, p.cout_total::float8 as cout_total, p.grant_doi, p.funder_classification,
              p.keywords, case when p.abstract_en is distinct from p.abstract then p.abstract_en end as abstract_en
       from app_projet p left join app_dispositif d on d.instrument_id = p.instrument_id
       left join app_financeur fi on fi.funder_id = p.funder_id where p.project_id = $1`,
      [id],
    ),
    requete<Fiche["participations"][number]>(
      `select a.organisation, a.role, a.funded_amount::float8 as funded_amount, a.source_ids, a.aide_source_defaut,
              exists (select 1 from app_participation_perimetre pp where pp.participation_id = a.participation_id
                      and pp.establishment_code = $2) as perimetre,
              (select string_agg(distinct n.label, ', ') from app_participation_perimetre pp
                 join app_noeud n on n.establishment_code = pp.establishment_code and n.node_code = pp.node_code
                where pp.participation_id = a.participation_id and pp.establishment_code = $2 and pp.scale_code = 'LABO') as laboratoires
       from app_participation a where a.project_id = $1
       order by perimetre desc, a.role = 'coordinateur' desc, a.organisation`,
      [id, ETAB],
    ),
    requete<Fiche["sources"][number]>(
      `select source_id, source_record_id, to_char(fetched_at, 'DD/MM/YYYY') as fetched_at
       from app_source_projet where project_id = $1 order by source_id`,
      [id],
    ),
    requete<{ c: boolean }>(`select exists (select 1 from app_centre_site where project_id = $1 and establishment_code = $2) as c`, [id, ETAB]),
    requete<Fiche["themes"][number]>(
      `select coalesce(label_fr, label) as label, case when label_fr is not null then label end as label_en, subfield, field,
              score::float8 as score, rang from app_theme_projet where project_id = $1 order by rang`,
      [id],
    ),
  ]);
  if (!projet[0]) return null;
  return { projet: projet[0], participations, sources, centre: centre[0].c, themes };
}

export const fiche = unstable_cache(ficheBrute, ["fiche-v7"], CACHE);

// Nom du thème OpenAlex d'un filtre posé par un clic (affichage seulement)
const libelleThemeCache = unstable_cache(
  async (id: string) =>
    (
      await requete<{ l: string }>(`select coalesce(label_fr, label) as l from app_theme_projet where topic_id = $1 limit 1`, [id])
    )[0]?.l ?? null,
  ["libelle-theme-v1"],
  CACHE,
);

export async function completerLibelles(f: Filtres): Promise<Filtres> {
  if (!f.theme) return f;
  const l = await libelleThemeCache(f.theme);
  return l ? { ...f, libelles: { theme: l } } : f;
}
