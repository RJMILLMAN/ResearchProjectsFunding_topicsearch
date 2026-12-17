import { ScrollArea, Typography, VisuallyHidden } from "@mantine/core";
import type { Metadata } from "next";
import t from "@/components/Texte/Texte.module.css";

export const metadata: Metadata = { title: "Méthode" };

export default function Methode() {
  return (
    <Typography maw="46rem">
      <h1 className={t.titre}>Méthode</h1>
      <p className={t.chapo}>
        Les choix qui déterminent ce que le tableau de bord compte, et leurs effets mesurés. Les chiffres datent du
        15/12/2026 (base chargée avec les sources du lot 1).
      </p>

      <h2>Périmètre</h2>
      <p>
        Le périmètre de l&apos;<span className={t.insecable}>Université Paris-Saclay</span> est défini par les tutelles
        des laboratoires (définition de la Direction de la recherche et de la valorisation, 17/12/2026). Il part du
        référentiel consolidé des 258 structures de recherche du site ; les tutelles sont celles du Répertoire national
        des structures de recherche (RNSR), au sens d&apos;« établissement tutelle » seulement. Chaque laboratoire entre
        dans un seul périmètre, dans cet ordre&nbsp;:
      </p>
      <ul>
        <li>
          <strong>Périmètre composantes</strong>&nbsp;: l&apos;<span className={t.insecable}>Université Paris-Saclay</span>{" "}
          est tutelle (129 laboratoires, rattachés à leur faculté quand elle est connue)&nbsp;;
        </li>
        <li>
          <strong>Établissements composantes</strong>&nbsp;: sinon, CentraleSupélec, l&apos;ENS Paris-Saclay,
          AgroParisTech ou l&apos;Institut d&apos;Optique est tutelle (4 laboratoires)&nbsp;;
        </li>
        <li>
          <strong>Organismes de recherche partenaires</strong>&nbsp;: sinon, le CEA, le CNRS, l&apos;IHES, INRAE, Inria,
          l&apos;ONERA ou l&apos;Inserm est tutelle (96 laboratoires)&nbsp;;
        </li>
        <li>
          <strong>Universités associées</strong>&nbsp;: sinon, l&apos;Université de Versailles Saint-Quentin-en-Yvelines
          (UVSQ) ou l&apos;Université d&apos;Évry est tutelle (27 laboratoires).
        </li>
      </ul>
      <p>
        Le grand établissement réunit les trois premiers périmètres (229 laboratoires)&nbsp;; la vue «&nbsp;Grand
        établissement et universités partenaires&nbsp;» y ajoute les universités associées. Une participation signée par
        un établissement, sans laboratoire, compte dans le périmètre de cet établissement. Un nouveau numéro RNSR qui
        succède à une unité du référentiel compte pour cette unité.
      </p>

      <h2>Rattachement aux laboratoires et aux établissements</h2>
      <p>
        Un projet compte dans le périmètre si l&apos;un de ses participants est rattaché à un laboratoire ou à un
        établissement du périmètre. Le rattachement se fait d&apos;abord par un identifiant publié par la source (RNSR,
        SIREN, PIC, ROR, Paysage).
      </p>
      <p>
        Quand la source ne donne qu&apos;un nom, une table d&apos;alias le relie à l&apos;établissement, selon la
        méthode du consortium CRISalid&nbsp;: noms et variantes du registre ROR, noms officiels, variantes relevées
        dans les données. Pour un établissement qui a changé de nom, l&apos;appellation la plus récente est retenue
        (Université Paris XI&nbsp;: Université Paris-Sud, puis{" "}
        <span className={t.insecable}>Université Paris-Saclay</span>). Ces rattachements par le nom sont automatiques dans
        cette version et seront validés à la main dans la suivante.
      </p>
      <ScrollArea type="auto" offsetScrollbars="x">
        <table>
          <caption>
            <VisuallyHidden>Indicateurs du rattachement, 15/12/2026</VisuallyHidden>
          </caption>
          <thead>
            <tr>
              <th scope="col">Indicateur</th>
              <th scope="col" className={t.nombre}>
                Valeur
              </th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td>Projets dans le périmètre</td>
              <td className={t.nombre}>4 856</td>
            </tr>
            <tr>
              <td>dont ANR / Union européenne / DIM Île-de-France / INCa / ANSES</td>
              <td className={t.nombre}>4 115 / 582 / 145 / 11 / 3</td>
            </tr>
            <tr>
              <td>Participations du périmètre, comptées une fois (815 répétées d&apos;une source à l&apos;autre, fusionnées)</td>
              <td className={t.nombre}>6 201</td>
            </tr>
            <tr>
              <td>Aide reçue connue (part des participations) / dont reprise de scanR (projets PIA)</td>
              <td className={t.nombre}>92,5 % / 154 M€</td>
            </tr>
            <tr>
              <td>Projets qui ne tiennent au périmètre que par un rattachement par le nom (à valider)</td>
              <td className={t.nombre}>171 (3,5 %)</td>
            </tr>
            <tr>
              <td>Projets qui ne tiennent qu&apos;à la succession d&apos;un laboratoire fermé (historique du RNSR)</td>
              <td className={t.nombre}>314 (6,5 %)</td>
            </tr>
            <tr>
              <td>Projets qui ne tiennent qu&apos;à l&apos;UVSQ ou à l&apos;Université d&apos;Évry, sans laboratoire</td>
              <td className={t.nombre}>109</td>
            </tr>
            <tr>
              <td>Participations d&apos;organismes nationaux sans laboratoire, non comptées</td>
              <td className={t.nombre}>8 816</td>
            </tr>
            <tr>
              <td>Participations de centres d&apos;organismes nationaux du site, sans laboratoire, non comptées</td>
              <td className={t.nombre}>889</td>
            </tr>
          </tbody>
        </table>
      </ScrollArea>

      <h3>Organismes nationaux</h3>
      <p>
        Quand seul le CNRS, le CEA, l&apos;Inserm, INRAE, Inria, l&apos;ONERA ou l&apos;IHES apparaît, sans
        laboratoire, rien n&apos;indique que le projet concerne Paris-Saclay&nbsp;: il n&apos;est pas compté dans le
        périmètre, il est placé en revue et affiché à part. C&apos;est vrai aussi d&apos;un centre du site (CEA
        Saclay, délégation CNRS Île-de-France Sud, INRAE Versailles-Saclay, Inria Saclay), compté à part. Les
        universités membres associées (UVSQ, Université d&apos;Évry) sans laboratoire comptent au niveau du grand
        établissement, dans une catégorie distincte.
      </p>

      <h2>Sources et compléments</h2>
      <ul>
        <li>
          <strong>ANR</strong>&nbsp;: fichiers des projets et des partenaires (data.gouv.fr), complétés pour
          l&apos;appel à projets générique par data.anr.fr (type de projet PRC, JCJC, PRCE…, comité, tutelles).
        </li>
        <li>
          <strong>Union européenne</strong>&nbsp;: jeux du ministère (PCRI), complétés par CORDIS pour les titres,
          les dates et le coût total, absents de la PCRI pour Horizon 2020.
        </li>
        <li>
          <strong>scanR</strong>&nbsp;: projets dont un participant est une structure du périmètre&nbsp;; il apporte
          des laboratoires et d&apos;autres financeurs (DIM Île-de-France, INCa, ANSES).
        </li>
      </ul>
      <p>
        Un même projet présent dans plusieurs sources est réuni par son identifiant (code ANR, numéro de projet
        européen). Aucune fusion approximative n&apos;est faite sans vérification.
      </p>

      <h3>Participations et montants</h3>
      <p>
        Une même participation peut être publiée par plusieurs sources (scanR et le financeur, ou deux fichiers du
        ministère). Après le rattachement, les participations d&apos;un même projet rattachées au même laboratoire ou
        au même établissement sont réunies et comptées une fois&nbsp;; deux partenaires publiés comme tels par une
        même source (deux équipes d&apos;un laboratoire) restent distincts.
      </p>
      <p>
        L&apos;aide reçue est le montant publié par le financeur pour chaque partenaire. L&apos;ANR ne publie pas
        l&apos;aide par partenaire des projets PIA / France 2030&nbsp;: le montant publié par scanR est alors repris,
        s&apos;il ne dépasse pas l&apos;aide totale du projet, et la fiche projet le signale. Un montant supérieur à
        l&apos;aide totale du projet est écarté.
      </p>

      <h2 id="themes">Thèmes et champs disciplinaires des projets</h2>
      <p>
        Les thèmes viennent de la taxonomie d&apos;OpenAlex (
        <a href="https://docs.openalex.org/api-entities/topics">documentation des thèmes OpenAlex</a>), qui range 4 516
        thèmes dans des sous-champs, des champs disciplinaires et quatre domaines. Chaque projet reçoit au plus trois
        thèmes, ceux dont le texte est le plus proche de son titre, de ses mots-clés et de son résumé, au-dessus d&apos;un
        seuil de similarité. Le calcul reprend la méthode crisalid-taxi avec un modèle d&apos;embeddings libre exécuté
        en local (multilingual-e5-small), sans service payant.
      </p>
      <p>
        Un projet sans résumé ni mots-clés assez proches d&apos;un thème n&apos;en reçoit aucun&nbsp;: la part des projets
        classés est indiquée sous chaque graphique. Un projet compte dans le champ disciplinaire de chacun de ses thèmes.
        Les libellés sont traduits en français par un modèle de langage servi par ILaaS, l&apos;infrastructure mutualisée
        de l&apos;enseignement supérieur et de la recherche&nbsp;; le libellé anglais d&apos;OpenAlex reste affiché quand
        la traduction n&apos;a pas été retenue.
      </p>

      <h2>Période</h2>
      <p>ANR depuis 2010, Union européenne depuis 2014. Un filtre par années et par dates est prévu.</p>

      <h2>Limites connues</h2>
      <ul>
        <li>Les financeurs privés sans données ouvertes ne sont pas couverts&nbsp;; le manque sera documenté.</li>
        <li>L&apos;édition 2026 de l&apos;appel générique de l&apos;ANR n&apos;a pas encore son type de projet.</li>
        <li>Une partie des projets Horizon Europe les plus récents n&apos;a pas encore de dates dans CORDIS.</li>
      </ul>
    </Typography>
  );
}
