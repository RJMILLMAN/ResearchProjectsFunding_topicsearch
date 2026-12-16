// Page Dispositifs : mêmes filtres que le tableau de bord (recherche plein texte comprise), synthèse, graphique des
// familles de dispositifs (barres ou bulles famille × année), table filtrable dont le code mène à la page Projets
// filtrée sur ce dispositif ; assistant à venir en colonne de droite.
import type { Metadata } from "next";
import { Avis, Chiffres, EnTete, FormulaireEtExport, GrilleGraphiques, PageOutils, TitreSection } from "@/components/Blocs";
import Filtres from "@/components/Filtres";
import Graphique from "@/components/Graphique";
import Info from "@/components/Info/Info";
import { nomCourt } from "@/lib/couleurs";
import { fmt } from "@/lib/data";
import { avec, versQuery } from "@/lib/filtres";
import { contexte, meur, pluriel, raisonIndisponible, type SearchParams } from "@/lib/page";
import { dispositifsSelection, vueEnsemble } from "@/lib/requetes";
import { graphiques, noteSource } from "@/lib/vue";
import TableDispositifs from "./TableDispositifs";

export const dynamic = "force-dynamic";

export const metadata: Metadata = { title: "Dispositifs" };

export default async function Dispositifs({ searchParams }: { searchParams: SearchParams }) {
  const ctx = await contexte(searchParams);
  if (!ctx.ok)
    return (
      <>
        <EnTete titre="Dispositifs de financement" />
        <Avis>{ctx.raison}</Avis>
      </>
    );
  const { filtres: f, options, ignores } = ctx;
  let lignes: Awaited<ReturnType<typeof dispositifsSelection>>;
  let v: Awaited<ReturnType<typeof vueEnsemble>>;
  try {
    [lignes, v] = await Promise.all([dispositifsSelection(f), vueEnsemble(f)]);
  } catch (e) {
    return (
      <>
        <EnTete titre="Dispositifs de financement" />
        <Avis>{raisonIndisponible(e)}</Avis>
      </>
    );
  }
  const g = graphiques(v, f, "/dispositifs");
  const publies = lignes.filter((l) => l.id);
  const familles = new Set(publies.map((l) => `${l.financeur}|${l.famille}`));
  const premiere = [...g.familles].sort((a, b) => b.valeur - a.valeur)[0];
  const sansDispositif = lignes.find((l) => !l.id);
  const rangs = lignes.map((l) => ({
    ...l,
    financeur: nomCourt(l.financeur),
    href: l.id ? `/projets${avec(f, { dispositif: [l.id] })}` : null,
  }));

  return (
    <PageOutils assistant="Dispositifs" exporter={versQuery(f)}>
      <EnTete titre="Dispositifs de financement">
        Appels, programmes et actions qui financent les projets de la sélection. Les filtres et la recherche s&apos;appliquent
        aux projets ; le code d&apos;un dispositif ouvre la liste de ses projets.
      </EnTete>
      <FormulaireEtExport query={versQuery(f)}>
        <Filtres key={versQuery(f)} action="/dispositifs" filtres={f} options={options} ignores={ignores} />
      </FormulaireEtExport>

      <Chiffres
        items={[
          {
            valeur: fmt(publies.length),
            libelle: (
              <>
                {publies.length > 1 ? "dispositifs" : "dispositif"} publiés{" "}
                <Info libelle="Dispositifs">
                  Un dispositif est un code d&apos;appel ou d&apos;action tel que publié par le financeur (AAPG2022, ERC,
                  LABX…), avec son libellé lisible. L&apos;Appel à projets générique de 2014, publié sans année par
                  l&apos;ANR, est rangé sous le code AAPG2014.
                </Info>
              </>
            ),
          },
          { valeur: fmt(familles.size), libelle: "familles (libellé sans l'année d'appel)" },
          {
            valeur: fmt(v.chiffres.n_projets),
            libelle: `projets${sansDispositif ? `, dont ${pluriel(sansDispositif.n_projets, "projet")} sans dispositif publié` : ""}`,
          },
          { valeur: meur(v.chiffres.aide_recue), libelle: "d'aide reçue par le périmètre" },
        ]}
      />

      {g.familles.length > 0 && (
        <GrilleGraphiques une>
          <Graphique
            titre="Familles de dispositifs, toutes années d'appel"
            sousTitre={premiere ? `En tête : ${premiere.libelle} (${pluriel(premiere.valeur, "projet")})` : undefined}
            source={`${noteSource(f, options, v.miseAJour)} · AAPG 2014 à 2026 réunis sous « Appel à projets générique »`}
            types={["bulles", "barres"]}
            points={g.familles}
            cellules={g.cellules}
            filtreGroupe={{ libelle: "Financeur" }}
            max={15}
            fichier="familles-de-dispositifs"
          />
        </GrilleGraphiques>
      )}

      <TitreSection titre={`Dispositifs (${fmt(lignes.length)})`} />
      <TableDispositifs lignes={rangs} />
    </PageOutils>
  );
}
