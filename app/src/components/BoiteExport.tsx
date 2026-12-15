// Boîte d'export, à droite du formulaire : rapport PowerPoint et classeur Excel de la sélection affichée.
import Info from "./Info";

export default function BoiteExport({ query }: { query: string }) {
  return (
    <aside className="boite-export" aria-labelledby="export-titre">
      <h2 id="export-titre">Exporter la sélection</h2>
      <p>
        <a className="bouton-export" href={`/export/pptx${query}`} download>
          Rapport PowerPoint
        </a>{" "}
        <Info libelle="Rapport PowerPoint">
          Exporte la sélection actuelle sous la forme d&apos;un rapport PowerPoint à la charte de l&apos;Université :
          chiffres clés, années, financeurs, dispositifs, thématiques, ensembles et laboratoires, principaux projets,
          méthodologie. Graphiques natifs, modifiables dans PowerPoint.
        </Info>
      </p>
      <p>
        <a className="bouton-export" href={`/export/xlsx${query}`} download>
          Classeur Excel
        </a>{" "}
        <Info libelle="Classeur Excel">
          Exporte la sélection actuelle sous la forme d&apos;un classeur Excel avec un onglet par facette des données
          (projets, années, financeurs, dispositifs, familles par année, thématiques, ensembles, laboratoires), plus les
          onglets Rapport, Méthodologie et Sources.
        </Info>
      </p>
      <p className="small muted">Mêmes filtres que la page ; quelques secondes de préparation.</p>
    </aside>
  );
}
