// Page Projets : mêmes filtres que le tableau de bord, chiffres et graphiques clés de la sélection, liste complète
// paginée (triée par pertinence quand une recherche est posée), export CSV ; assistant à venir en colonne de droite.
import type { Metadata } from "next";
import { Anchor, Group, Text } from "@mantine/core";
import LienInterne from "@/components/LienInterne";
import { Avis, Chiffres, EnTete, FormulaireEtExport, GrilleGraphiques, PageOutils, TitreSection } from "@/components/Blocs";
import Filtres from "@/components/Filtres";
import Graphique from "@/components/Graphique";
import Info from "@/components/Info/Info";
import ListeProjets from "@/components/ListeProjets";
import OutilsListe from "@/components/OutilsListe";
import { fmt } from "@/lib/data";
import { versQuery } from "@/lib/filtres";
import { contexte, meur, pct, pluriel, raisonIndisponible, type SearchParams } from "@/lib/page";
import { liste, PAR_PAGE, vueEnsemble } from "@/lib/requetes";
import { graphiques, NOTE_AIDE, noteSource, series } from "@/lib/vue";
import { libelleRequete } from "@/lib/thematiques";

// Toujours rendue à la demande : les filtres sont dans l'adresse, les résultats de la base en cache une heure.
export const dynamic = "force-dynamic";

export const metadata: Metadata = { title: "Projets" };

export default async function Projets({ searchParams }: { searchParams: SearchParams }) {
  const ctx = await contexte(searchParams);
  if (!ctx.ok)
    return (
      <>
        <EnTete titre="Projets" />
        <Avis>{ctx.raison}</Avis>
      </>
    );
  const { filtres: f, options, ignores } = ctx;
  let r: Awaited<ReturnType<typeof liste>>;
  let v: Awaited<ReturnType<typeof vueEnsemble>>;
  try {
    [r, v] = await Promise.all([liste(f), vueEnsemble(f)]);
  } catch (e) {
    return (
      <>
        <EnTete titre="Projets" />
        <Avis>{raisonIndisponible(e)}</Avis>
      </>
    );
  }
  const c = v.chiffres;
  const source = noteSource(f, options, v.miseAJour);
  const pages = Math.max(1, Math.ceil(r.total / PAR_PAGE));
  const page = Math.min(f.page, pages);
  const lienPage = (n: number) => `/projets${versQuery({ ...f, page: n }, false)}`;
  const g = graphiques(v, f, "/projets");
  return (
    <PageOutils assistant="Projets" exporter={versQuery(f)}>
      <EnTete titre="Projets">
        {f.q ? (
          <>
            Recherche «&nbsp;{f.q}&nbsp;» : {pluriel(r.total, "projet")}, du plus pertinent au moins pertinent.
          </>
        ) : (
          <>Tous les projets de la sélection, du plus récent au plus ancien.</>
        )}
        {f.requete && <> Thème : {libelleRequete(f.requete, f.confiance)}.</>}
      </EnTete>
      <FormulaireEtExport query={versQuery(f)}>
        <Filtres key={versQuery(f)} action="/projets" filtres={f} options={options} ignores={ignores} />
      </FormulaireEtExport>

      <Chiffres
        items={[
          { valeur: fmt(c.n_projets), libelle: c.n_projets > 1 ? "projets" : "projet" },
          { valeur: fmt(c.n_participations), libelle: "participations du périmètre" },
          {
            valeur: meur(c.aide_recue),
            libelle: (
              <>
                d&apos;aide reçue, connue pour {pct(c.n_part_aide, c.n_participations)} des participations{" "}
                <Info libelle="Source du montant">
                  {NOTE_AIDE}
                  {c.aide_a_defaut ? ` Dans cette sélection, ${meur(c.aide_a_defaut)} viennent de scanR.` : ""}
                </Info>
              </>
            ),
          },
          {
            valeur: fmt(c.n_dispositifs),
            libelle: `${c.n_dispositifs > 1 ? "dispositifs" : "dispositif"}, ${pluriel(c.n_financeurs, "financeur")}`,
          },
        ]}
      />

      {r.total > 0 && (
        <GrilleGraphiques>
          <Graphique
            titre="Projets par année d'appel"
            sousTitre={g.pic ? `Pic en ${g.pic.annee} : ${pluriel(g.pic.n, "projet")}` : undefined}
            source={source}
            types={["barres", "courbe"]}
            points={g.annees}
            courbes={series(v)}
            temporel
            fichier="projets-par-annee"
          />
          <Graphique
            titre="Répartition des projets par financeur"
            source={source}
            types={["anneau", "barres"]}
            points={g.financeurs}
            fichier="projets-par-financeur"
          />
        </GrilleGraphiques>
      )}

      <TitreSection
        titre={`Liste (${fmt(r.total)})`}
        liens={
          <>
            <Anchor href={`/projets/export${versQuery(f)}`} download size="sm">
              exporter (CSV)
            </Anchor>{" "}
            ·{" "}
            <LienInterne href={`/${versQuery(f)}`} size="sm">
              tableau de bord
            </LienInterne>
          </>
        }
      />
      <OutilsListe action="/projets" filtres={f} options={options} />
      <ListeProjets lignes={r.lignes} />
      {pages > 1 && (
        <Group component="nav" aria-label="Pages" justify="center" gap="lg" my="lg">
          {page > 1 && (
            <LienInterne href={lienPage(page - 1)}>
              ← Précédente
            </LienInterne>
          )}
          <Text>
            Page {page} sur {pages}
          </Text>
          {page < pages && (
            <LienInterne href={lienPage(page + 1)}>
              Suivante →
            </LienInterne>
          )}
        </Group>
      )}
    </PageOutils>
  );
}
