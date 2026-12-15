import type { Metadata } from "next";

export const metadata: Metadata = { title: "Méthode" };

export default function Methode() {
  return (
    <div className="prose">
      <h1>Méthode</h1>
      <p className="lead">
        Les choix qui déterminent ce que le tableau de bord compte, et leurs effets mesurés. Les chiffres datent du
        15/12/2026 et portent sur les fichiers collectés, avant leur chargement en base.
      </p>

      <h2>Périmètre</h2>
      <p>
        Le périmètre de l&apos;<span className="nowrap">Université Paris-Saclay</span> réunit 258 laboratoires,
        identifiés par leur numéro RNSR, et 16 établissements (universités, établissements-composantes, organismes
        nationaux). Il est validé à titre provisoire et sera aligné sur le référentiel des structures de
        l&apos;université dès sa réception.
      </p>

      <h2>Rattachement aux laboratoires</h2>
      <p>
        Un projet est rattaché à un laboratoire par un identifiant publié par la source (RNSR, Paysage, SIREN, ROR,
        PIC). Aucun rattachement n&apos;est deviné à partir d&apos;un nom&nbsp;: un cas incertain est placé en revue et
        compté à part.
      </p>

      <h3>Organismes nationaux dans les projets européens</h3>
      <p>
        Quand seul le CNRS, le CEA, l&apos;Inserm, INRAE, Inria, l&apos;ONERA ou l&apos;IHES apparaît, sans
        laboratoire, rien n&apos;indique que le projet concerne Paris-Saclay&nbsp;: il n&apos;est pas compté dans le
        périmètre, il est placé en revue et affiché à part.
      </p>
      <div className="table-wrap">
        <table>
          <thead>
            <tr>
              <th scope="col">Programme</th>
              <th scope="col" className="num">
                Établissement du site ou laboratoire identifié
              </th>
              <th scope="col" className="num">
                Organisme national seul
              </th>
              <th scope="col" className="num">
                Dont laboratoire retrouvé par scanR
              </th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td>Horizon Europe</td>
              <td className="num">337</td>
              <td className="num">2 167</td>
              <td className="num">64</td>
            </tr>
            <tr>
              <td>Horizon 2020</td>
              <td className="num">175</td>
              <td className="num">3 127</td>
              <td className="num">0</td>
            </tr>
          </tbody>
        </table>
      </div>
      <p className="muted small">
        Nombre de projets. Un organisme national participe à des projets dans toute la France&nbsp;: les compter
        tous gonflerait fortement le périmètre.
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

      <h2>Période</h2>
      <p>ANR depuis 2010, Union européenne depuis 2014. Un filtre par années et par dates est prévu.</p>

      <h2>Limites connues</h2>
      <ul>
        <li>Les financeurs privés sans données ouvertes ne sont pas couverts&nbsp;; le manque sera documenté.</li>
        <li>L&apos;édition 2026 de l&apos;appel générique de l&apos;ANR n&apos;a pas encore son type de projet.</li>
        <li>Une partie des projets Horizon Europe les plus récents n&apos;a pas encore de dates dans CORDIS.</li>
      </ul>
    </div>
  );
}
