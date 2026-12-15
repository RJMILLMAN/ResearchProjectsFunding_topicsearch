// Page Dispositifs : mêmes filtres que le tableau de bord (recherche plein texte comprise), synthèse, graphique des
// familles de dispositifs (barres ou bulles famille × année), table filtrable dont le code mène à la page Projets
// filtrée sur ce dispositif ; assistant à venir en colonne de droite.
import type { Metadata } from "next";
import AssistantAVenir from "@/components/AssistantAVenir";
import BoiteExport from "@/components/BoiteExport";
import Filtres from "@/components/Filtres";
import Graphique from "@/components/Graphique";
import Info from "@/components/Info";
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
        <h1>Dispositifs de financement</h1>
        <p className="notice">{ctx.raison}</p>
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
        <h1>Dispositifs de financement</h1>
        <p className="notice">{raisonIndisponible(e)}</p>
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
    <div className="page-outils">
      <div className="principal">
        <h1>Dispositifs de financement</h1>
        <p className="lead">
          Appels, programmes et actions qui financent les projets de la sélection. Les filtres et la recherche s&apos;appliquent
          aux projets ; le code d&apos;un dispositif ouvre la liste de ses projets.
        </p>
        <div className="formulaire-et-export">
          <Filtres action="/dispositifs" filtres={f} options={options} ignores={ignores} />
          <BoiteExport query={versQuery(f)} />
        </div>

        <div className="cards">
          <div className="card">
            <div className="value">{fmt(publies.length)}</div>
            <div className="label">
              {publies.length > 1 ? "dispositifs" : "dispositif"} publiés{" "}
              <Info libelle="Dispositifs">
                Un dispositif est un code d&apos;appel ou d&apos;action tel que publié par le financeur (AAPG2022, ERC,
                LABX…), avec son libellé lisible (D-29). L&apos;Appel à projets générique de 2014, publié sans année par
                l&apos;ANR, est rangé sous le code AAPG2014.
              </Info>
            </div>
          </div>
          <div className="card">
            <div className="value">{fmt(familles.size)}</div>
            <div className="label">familles (libellé sans l&apos;année d&apos;appel)</div>
          </div>
          <div className="card">
            <div className="value">{fmt(v.chiffres.n_projets)}</div>
            <div className="label">
              projets
              {sansDispositif ? `, dont ${pluriel(sansDispositif.n_projets, "projet")} sans dispositif publié` : ""}
            </div>
          </div>
          <div className="card">
            <div className="value">{meur(v.chiffres.aide_recue)}</div>
            <div className="label">d&apos;aide reçue par le périmètre</div>
          </div>
        </div>

        {g.familles.length > 0 && (
          <div className="grille grille-une">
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
          </div>
        )}

        <h2>Dispositifs ({fmt(lignes.length)})</h2>
        <TableDispositifs lignes={rangs} />
      </div>
      <AssistantAVenir page="Dispositifs" />
    </div>
  );
}
