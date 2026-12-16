// Composant serveur : sous-composants de Table importés par leur nom (Table.Tr ne passe pas la frontière serveur)
import {
  Badge,
  ScrollArea,
  Table,
  TableScrollContainer,
  TableTbody,
  TableTd,
  TableTh,
  TableThead,
  TableTr,
  Typography,
} from "@mantine/core";
import type { Metadata } from "next";
import t from "@/components/Texte/Texte.module.css";
import { couverture, sources } from "@/lib/data";

export const metadata: Metadata = { title: "Sources" };

// Présence d'un financeur dans l'outil : couleur seulement pour ce qui manque en partie
const PRESENCE: Record<string, { libelle: string; couleur: string }> = {
  complet: { libelle: "Complet", couleur: "green" },
  partiel: { libelle: "Partiel", couleur: "yellow" },
  absent: { libelle: "Absent", couleur: "gray" },
};
const ORDRE = ["complet", "partiel", "absent"];

export default function Sources() {
  const financeurs = [...couverture.financeurs].sort((a, b) => ORDRE.indexOf(a.presence) - ORDRE.indexOf(b.presence));
  const n = (p: string) => financeurs.filter((f) => f.presence === p).length;
  return (
    <Typography>
      <h1 className={t.titre}>Sources</h1>
      <p className={t.chapo}>
        Données ouvertes utilisées pour la collecte actuelle, avec leur producteur et leur licence. Les données
        dérivées sont publiées sous licence ODbL 1.0, avec mention de chaque producteur.
      </p>
      <ScrollArea type="auto" offsetScrollbars="x">
        <table>
          <thead>
            <tr>
              <th scope="col">Source</th>
              <th scope="col">Producteur</th>
              <th scope="col">Licence</th>
              <th scope="col">Rôle</th>
            </tr>
          </thead>
          <tbody>
            {sources.map((s) => (
              <tr key={s.id} id={s.id}>
                <td>
                  <a href={s.url} rel="noopener noreferrer">
                    {s.nom}
                  </a>
                </td>
                <td>{s.producteur}</td>
                <td>{s.licence}</td>
                <td>{s.role}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </ScrollArea>
      <p className={t.discret}>
        Les jeux de data.anr.fr (appel à projets générique) sont sous licence ODbL, les fichiers de CORDIS sous CC BY
        4.0, les autres sources sous Licence Ouverte Etalab. Les tables internes qui définissent le périmètre des
        laboratoires ne sont pas diffusées.
      </p>

      <h2 id="financeurs-absents">Financeurs couverts et financements absents</h2>
      <p>
        <strong>L&apos;outil ne couvre pas tous les financements de la recherche.</strong> Sur {financeurs.length}{" "}
        financeurs recensés, {n("complet")} sont couverts entièrement, {n("partiel")} en partie et {n("absent")} sont
        absents : leurs projets ne figurent dans aucun chiffre du site. Les montants et les nombres de projets affichés
        sont donc des minimums pour l&apos;ensemble des financements.
      </p>
      <TableScrollContainer minWidth={760}>
        <Table verticalSpacing="sm">
          <TableThead>
            <TableTr>
              <TableTh>Financeur</TableTh>
              <TableTh>Type</TableTh>
              <TableTh className={t.insecable}>Dans l&apos;outil</TableTh>
              <TableTh>Précision</TableTh>
            </TableTr>
          </TableThead>
          <TableTbody>
            {financeurs.map((f) => (
              <TableTr key={f.nom}>
                <TableTd>{f.nom}</TableTd>
                <TableTd>{f.type}</TableTd>
                <TableTd className={t.insecable}>
                  <Badge variant="dot" color={PRESENCE[f.presence]?.couleur ?? "gray"} size="sm">
                    {PRESENCE[f.presence]?.libelle ?? f.presence}
                  </Badge>
                </TableTd>
                <TableTd>{f.note}</TableTd>
              </TableTr>
            ))}
          </TableTbody>
        </Table>
      </TableScrollContainer>
      <h3>Autres financements absents</h3>
      <ul>
        {couverture.autres.map((a) => (
          <li key={a.libelle}>
            <strong>{a.libelle}</strong> : {a.note}
          </li>
        ))}
      </ul>
    </Typography>
  );
}
