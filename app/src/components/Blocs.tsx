// Blocs de mise en page communs aux pages (Mantine) : page à colonne d'assistant, en-tête de page, formulaire et
// boîte d'export côte à côte, chiffres clés, grille de graphiques, avertissement, section titrée.
import { Alert, Box, Grid, GridCol, Group, Paper, SimpleGrid, Stack, Stat, StatLabel, StatValue, Text, Title } from "@mantine/core";
import { QUOTA_JOUR, assistantConfigure } from "@/lib/assistant";
import Assistant from "./Assistant";
import BoiteExport from "./BoiteExport";
import classes from "./Blocs.module.css";

// Contenu principal et, à droite sur grand écran, l'assistant puis la boîte d'export de la sélection (query), qui
// suivent le défilement de la page. Sur petit écran, la boîte d'export est sous le formulaire (FormulaireEtExport).
export function PageOutils({ assistant, exporter, children }: { assistant: string; exporter?: string; children: React.ReactNode }) {
  return (
    <Grid gap="xl">
      <GridCol span={{ base: 12, lg: 9 }}>{children}</GridCol>
      <GridCol span={{ base: 12, lg: 3 }}>
        <Stack gap="md" pos={{ base: "static", lg: "sticky" }} top={96}>
          <Box data-visite="assistant">
            <Assistant page={assistant} disponible={assistantConfigure()} quota={QUOTA_JOUR} />
          </Box>
          {exporter !== undefined && (
            <Box visibleFrom="lg" data-visite="export">
              <BoiteExport query={exporter} id="export-titre" />
            </Box>
          )}
        </Stack>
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

// Formulaire de recherche sur toute la largeur ; sur petit écran, la boîte d'export de la sélection le suit (sur grand
// écran, elle est sous l'assistant, dans PageOutils)
export function FormulaireEtExport({ query, children }: { query: string; children: React.ReactNode }) {
  return (
    <Stack gap="md" mb="lg">
      <Box data-visite="recherche">{children}</Box>
      <Box hiddenFrom="lg" data-visite="export">
        <BoiteExport query={query} id="export-titre-mobile" />
      </Box>
    </Stack>
  );
}

export type Chiffre = { valeur: string; libelle: React.ReactNode };

// Chiffres clés : la valeur en grand, centrée en haut de la carte à la couleur de la charte, puis son libellé aligné à
// gauche. Les valeurs sont ainsi sur une même ligne, quelle que soit la longueur des libellés.
export function Chiffres({ items, titre = "Chiffres clés" }: { items: Chiffre[]; titre?: string }) {
  return (
    <SimpleGrid component="section" aria-label={titre} cols={{ base: 1, xs: 2, md: 4 }} spacing="md" mb="lg" data-visite="chiffres">
      {items.map((c, i) => (
        <Paper key={i} withBorder p="md">
          <Stat color="charte" size="lg" classNames={{ root: classes.stat, body: classes.corps }}>
            <StatValue c="charte" className={classes.valeur}>{c.valeur}</StatValue>
            <StatLabel className={classes.libelle}>{c.libelle}</StatLabel>
          </Stat>
        </Paper>
      ))}
    </SimpleGrid>
  );
}

export function GrilleGraphiques({ une = false, children }: { une?: boolean; children: React.ReactNode }) {
  return (
    <SimpleGrid component="section" aria-label="Graphiques" cols={une ? 1 : { base: 1, md: 2 }} spacing="lg" mb="xl" data-visite="graphiques">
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
