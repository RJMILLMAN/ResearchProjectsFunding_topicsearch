// Liste des projets (bas de page du tableau de bord, page Projets) : acronyme, titre, financeur et dispositif, année,
// rôle et aide reçue par le périmètre.
import { Anchor, Table, TableScrollContainer, TableTbody, TableTd, TableTh, TableThead, TableTr, Text } from "@mantine/core";
import LienInterne from "@/components/LienInterne";
import t from "@/components/Texte/Texte.module.css";
import { eur } from "@/lib/page";
import type { LigneProjet } from "@/lib/requetes";

export default function ListeProjets({ lignes }: { lignes: LigneProjet[] }) {
  if (lignes.length === 0) return <Text size="sm">Aucun projet pour ces filtres.</Text>;
  return (
    <TableScrollContainer minWidth={720}>
      <Table withTableBorder verticalSpacing="xs" fz="sm">
        <TableThead>
          <TableTr>
            <TableTh scope="col">Projet</TableTh>
            <TableTh scope="col">Financeur et dispositif</TableTh>
            <TableTh scope="col" ta="right">
              Année
            </TableTh>
            <TableTh scope="col">Rôle du périmètre</TableTh>
            <TableTh scope="col" ta="right">
              Aide reçue par le périmètre
            </TableTh>
          </TableTr>
        </TableThead>
        <TableTbody>
          {lignes.map((p) => (
            <TableTr key={p.project_id}>
              <TableTd>
                <LienInterne href={`/projets/${encodeURIComponent(p.project_id)}`} size="sm" fw={600}>
                  {p.acronym || p.project_id}
                </LienInterne>
                {p.title && <Text size="xs">{p.title}</Text>}
              </TableTd>
              <TableTd>
                {p.funder_id}
                {p.dispositif ? ` · ${p.dispositif}` : ""}
                {p.dispositif_code && p.dispositif && !p.dispositif.includes(p.dispositif_code) && (
                  <Text component="span" size="xs">
                    {" "}
                    ({p.dispositif_code})
                  </Text>
                )}
                {p.instrument_detail ? ` · ${p.instrument_detail}` : ""}
              </TableTd>
              <TableTd ta="right">{p.call_year ?? ""}</TableTd>
              <TableTd>{p.roles}</TableTd>
              <TableTd ta="right" className={t.insecable}>
                {eur(p.aide_recue)}
              </TableTd>
            </TableTr>
          ))}
        </TableTbody>
      </Table>
    </TableScrollContainer>
  );
}
