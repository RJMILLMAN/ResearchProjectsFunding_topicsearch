"use client";

// Tableau des partenaires d'une fiche projet, avec ses filtres (périmètre, rôle) et un bouton qui les réinitialise.
// Les lignes arrivent mises en forme par la page (montants, sources) : le composant ne lit pas la base.
import {
  Badge,
  Button,
  Group,
  Select,
  Table,
  TableScrollContainer,
  TableTbody,
  TableTd,
  TableTh,
  TableThead,
  TableTr,
  Text,
} from "@mantine/core";
import { IconRestore } from "@tabler/icons-react";
import { useMemo, useState } from "react";
import Info from "./Info/Info";
import t from "./Texte/Texte.module.css";

export type LignePartenaire = {
  nom: string;
  organisation: string | null;
  perimetre: boolean;
  role: string | null;
  aide: string;
  scanr: boolean;
  sources: string;
};

export default function TableauPartenaires({ lignes, nomPerimetre, noteAide }: { lignes: LignePartenaire[]; nomPerimetre: string; noteAide: string }) {
  const [perimetre, setPerimetre] = useState<string | null>(null);
  const [role, setRole] = useState<string | null>(null);
  const roles = useMemo(() => [...new Set(lignes.map((l) => l.role).filter((r): r is string => !!r))].sort(), [lignes]);
  const vues = lignes.filter(
    (l) => (!perimetre || (perimetre === "oui") === l.perimetre) && (!role || l.role === role),
  );
  return (
    <>
      <Group gap="sm" align="flex-end" mb="sm" role="group" aria-label="Filtres du tableau des partenaires">
        <Select
          size="xs"
          label="Partenaires"
          placeholder="Tous"
          data={[
            { value: "oui", label: `Du périmètre ${nomPerimetre}` },
            { value: "non", label: "Hors périmètre" },
          ]}
          value={perimetre}
          onChange={setPerimetre}
          clearable
          w={230}
        />
        <Select size="xs" label="Rôle" placeholder="Tous" data={roles} value={role} onChange={setRole} clearable w={170} />
        <Button
          size="xs"
          variant="default"
          leftSection={<IconRestore size={14} />}
          onClick={() => {
            setPerimetre(null);
            setRole(null);
          }}
          disabled={!perimetre && !role}
        >
          Réinitialiser les filtres
        </Button>
        <Text size="xs">
          {vues.length} sur {lignes.length}
        </Text>
      </Group>
      <TableScrollContainer minWidth={640}>
        <Table withTableBorder verticalSpacing="xs" fz="sm">
          <TableThead>
            <TableTr>
              <TableTh scope="col">Partenaire</TableTh>
              <TableTh scope="col">Rôle</TableTh>
              <TableTh scope="col" ta="right">
                <Group gap={2} justify="flex-end" wrap="nowrap">
                  Aide reçue <Info libelle="Source du montant">{noteAide}</Info>
                </Group>
              </TableTh>
              <TableTh scope="col">Sources</TableTh>
            </TableTr>
          </TableThead>
          <TableTbody>
            {vues.map((a, i) => (
              <TableTr key={i}>
                <TableTd>
                  {a.nom}
                  {a.perimetre && (
                    <Badge size="sm" ml={6}>
                      {nomPerimetre}
                    </Badge>
                  )}
                  {a.organisation && <Text size="xs">{a.organisation}</Text>}
                </TableTd>
                <TableTd>{a.role ?? ""}</TableTd>
                <TableTd ta="right" className={t.insecable}>
                  {a.aide}
                  {a.scanr && <Text size="xs">scanR</Text>}
                </TableTd>
                <TableTd>
                  <Text size="xs">{a.sources}</Text>
                </TableTd>
              </TableTr>
            ))}
          </TableTbody>
        </Table>
      </TableScrollContainer>
    </>
  );
}
