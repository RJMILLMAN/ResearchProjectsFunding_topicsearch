// Boîte d'export, sous l'assistant (sous le formulaire sur petit écran) : rapport PowerPoint et classeur Excel de la sélection affichée.
import { Button, Group, Paper, Stack, Text, Title } from "@mantine/core";
import { IconFileSpreadsheet } from "@tabler/icons-react";
import { CHARTE } from "@/charte";
import BoutonPowerPoint from "./BoutonPowerPoint";
import Info from "./Info/Info";

export default function BoiteExport({ query, id }: { query: string; id: string }) {
  return (
    <Paper component="aside" withBorder p="md" aria-labelledby={id}>
      <Stack gap="sm">
        <Title order={2} size="h5" id={id} c="charte">
          Exporter la sélection
        </Title>
        <BoutonPowerPoint
          query={query}
          aide={
            <Info libelle="Rapport PowerPoint">
                Exporte la sélection actuelle sous la forme d&apos;un rapport PowerPoint à la charte de l&apos;{CHARTE.nom} :
                chiffres clés, années, financeurs, dispositifs, thématiques, ensembles et laboratoires, principaux projets,
                méthodologie. Graphiques natifs, modifiables dans PowerPoint. Sans le détail financier, le rapport ne montre aucun montant.
              </Info>
          }
        />
        <Group gap={6} wrap="nowrap">
          <Button
            component="a"
            href={`/export/xlsx${query}`}
            download
            variant="default"
            leftSection={<IconFileSpreadsheet size={18} />}
            fullWidth
          >
            Classeur Excel
          </Button>
          <Info libelle="Classeur Excel">
            Exporte la sélection actuelle sous la forme d&apos;un classeur Excel avec un onglet par facette des données
            (projets, années, financeurs, dispositifs, familles par année, thématiques, ensembles, laboratoires), plus les
            onglets Rapport, Méthodologie et Sources.
          </Info>
        </Group>
        <Text size="xs">Mêmes filtres que la page ; quelques secondes de préparation.</Text>
      </Stack>
    </Paper>
  );
}
