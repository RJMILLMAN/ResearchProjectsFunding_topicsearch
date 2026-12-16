import { ScrollArea, Typography } from "@mantine/core";
import type { Metadata } from "next";
import t from "@/components/Texte/Texte.module.css";
import { sources } from "@/lib/data";

export const metadata: Metadata = { title: "Sources" };

export default function Sources() {
  return (
    <Typography>
      <h1 className={t.titre}>Sources</h1>
      <p className={t.chapo}>
        Données ouvertes utilisées pour la première collecte, avec leur producteur et leur licence. Les données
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
                  <span className={t.discret}>{s.id}</span>{" "}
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
    </Typography>
  );
}
