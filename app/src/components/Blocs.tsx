// Blocs de mise en page communs aux pages (Mantine) : page à colonne d'assistant, en-tête de page, formulaire et
// boîte d'export côte à côte, chiffres clés, grille de graphiques, avertissement, section titrée.
import { Alert, Box, Grid, GridCol, Group, Paper, SimpleGrid, Stat, Text, Title } from "@mantine/core";
import { QUOTA_JOUR, assistantConfigure } from "@/lib/assistant";
import Assistant from "./Assistant";
import BoiteExport from "./BoiteExport";
import classes from "./Blocs.module.css";

// Contenu principal et, à droite sur grand écran, l'emplacement de l'assistant (V2)
export function PageOutils({ assistant, children }: { assistant: string; children: React.ReactNode }) {
  return (
    <Grid gap="xl">
      <GridCol span={{ base: 12, lg: 9 }}>{children}</GridCol>
      <GridCol span={{ base: 12, lg: 3 }}>
        <Box pos={{ base: "static", lg: "sticky" }} top={96}>
          <Assistant page={assistant} disponible={assistantConfigure()} quota={QUOTA_JOUR} />
        </Box>
      </GridCol>
    </Grid>
  );
}

export function EnTete({ titre, children }: { titre: React.ReactNode; children?: React.ReactNode }) {
  return (
    <Box component="header" mb="lg">
      <Title order={1} c="charte" mb={4}>
        {titre}
      </Title>
      {children && (
        <Text size="lg" maw="46rem">
          {children}
        </Text>
      )}
    </Box>
  );
}

// Formulaire de recherche et, à sa droite, la boîte d'export de la sélection
export function FormulaireEtExport({ query, children }: { query: string; children: React.ReactNode }) {
  return (
    <Grid gap="md" mb="lg" align="flex-start">
      <GridCol span={{ base: 12, md: 8 }}>{children}</GridCol>
      <GridCol span={{ base: 12, md: 4 }}>
        <BoiteExport query={query} />
      </GridCol>
    </Grid>
  );
}

export type Chiffre = { valeur: string; libelle: React.ReactNode };

// Chiffres clés : la valeur en grand, à la couleur de la charte, et son libellé
export function Chiffres({ items, titre = "Chiffres clés" }: { items: Chiffre[]; titre?: string }) {
  return (
    <SimpleGrid component="section" aria-label={titre} cols={{ base: 1, xs: 2, md: 4 }} spacing="md" mb="lg">
      {items.map((c, i) => (
        <Paper key={i} withBorder p="md">
          <Stat value={c.valeur} label={c.libelle} color="charte" size="lg" classNames={{ label: classes.libelle }} />
        </Paper>
      ))}
    </SimpleGrid>
  );
}

export function GrilleGraphiques({ une = false, children }: { une?: boolean; children: React.ReactNode }) {
  return (
    <SimpleGrid component="section" aria-label="Graphiques" cols={une ? 1 : { base: 1, md: 2 }} spacing="lg" mb="xl">
      {children}
    </SimpleGrid>
  );
}

export function Avis({ children }: { children: React.ReactNode }) {
  return (
    <Alert color="yellow" maw="46rem" my="md">
      {children}
    </Alert>
  );
}

// Titre de section suivi, sur la même ligne, de liens secondaires
export function TitreSection({ id, titre, liens }: { id?: string; titre: React.ReactNode; liens?: React.ReactNode }) {
  return (
    <Group gap="sm" align="baseline" mt="xl" mb="sm">
      <Title order={2} size="h3" id={id}>
        {titre}
      </Title>
      {liens && <Text size="sm">{liens}</Text>}
    </Group>
  );
}
