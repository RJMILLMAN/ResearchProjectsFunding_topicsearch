import { Anchor, Badge, Group, List, ListItem, Table, TableTbody, TableTd, TableTh, TableTr, Text, Title } from "@mantine/core";
import LienInterne from "@/components/LienInterne";
import { CHARTE } from "@/charte";
import { Avis, Chiffres, EnTete } from "./Blocs";
import t from "./Texte/Texte.module.css";
import { financeurs, fmt, nbDispositifs, programmes, sources } from "@/lib/data";

const ETAPES = [
  { etat: "done", libelle: "Fait", titre: "Référentiels", texte: "Périmètre de l'Université Paris-Saclay, financeurs, dispositifs." },
  { etat: "now", libelle: "En cours", titre: "Collecte des projets", texte: "ANR, Commission européenne et scanR chargés, rattachés aux laboratoires ; rapport de couverture à venir." },
  { etat: "now", libelle: "En cours", titre: "Tableau de bord", texte: "Première version : dispositifs, méthode et sources. Vues par périmètre et par financeur ensuite." },
  { etat: "next", libelle: "Ensuite", titre: "Thématiques et exports", texte: "Recherche plein texte, cas d'usage handicap, exports PNG et PowerPoint." },
];

export default function AccueilReferentiels({ raison }: { raison?: string }) {
  const projetsSources = programmes.reduce(
    (n, p) => n + p.dispositifs.filter((d) => d.niveau === "partie").reduce((m, d) => m + (d.projets ?? 0), 0),
    0,
  );
  const lien = (href: string, texte: string) => (
    <LienInterne href={href} inherit>
      {texte}
    </LienInterne>
  );
  const couleur = { done: "green", now: "charte", next: "gray" } as const;
  return (
    <>
      <EnTete titre="Projets de recherche financés">
        Recenser les projets de recherche financés, les dédoublonner et les rattacher aux laboratoires, à partir de
        données ouvertes. Premier établissement&nbsp;: l&apos;<span className={t.insecable}>{CHARTE.nom}</span>.
      </EnTete>
      <Avis>
        <strong>Version de démonstration.</strong> {raison ?? "Le tableau de bord n'est pas disponible pour le moment."}{" "}
        Les chiffres ci-dessous décrivent les référentiels et les sources, la page {lien("/methode", "Méthode")} détaille
        le rattachement.
      </Avis>

      <Chiffres
        items={[
          { valeur: String(sources.length), libelle: <>{lien("/sources", "sources ouvertes")} pour la première collecte</> },
          { valeur: String(financeurs.length), libelle: "financeurs au référentiel" },
          { valeur: fmt(nbDispositifs), libelle: <>{lien("/dispositifs", "dispositifs")} (ANR, Horizon 2020, Horizon Europe)</> },
          { valeur: fmt(projetsSources), libelle: "projets dans les fichiers sources, tous établissements confondus" },
        ]}
      />

      <Title order={2} size="h3" mt="xl" mb="sm">
        Premier cas d&apos;usage&nbsp;: la recherche sur le handicap
      </Title>
      <Text maw="46rem">
        Retrouver les projets de recherche liés au handicap pour l&apos;
        <span className={t.insecable}>{CHARTE.nom}</span>, avec la même définition que le recensement des
        publications déjà réalisé (sept blocs de termes, recherche dans les titres, mots-clés et résumés). La liste
        sera consultable et exportable dès que les projets seront chargés.
      </Text>

      <Title order={2} size="h3" mt="xl" mb="sm">
        Avancement
      </Title>
      <List type="ordered" listStyleType="none" spacing="xs" maw="46rem" p={0}>
        {ETAPES.map((e) => (
          <ListItem key={e.titre}>
            <Group gap="sm" wrap="nowrap" align="baseline">
              <Badge color={couleur[e.etat as keyof typeof couleur]} variant="outline" w={90} miw={90}>
                {e.libelle}
              </Badge>
              <Text>
                <strong>{e.titre}.</strong> {e.texte}
              </Text>
            </Group>
          </ListItem>
        ))}
      </List>

      <Title order={2} size="h3" mt="xl" mb="sm">
        Période couverte
      </Title>
      <Table variant="vertical" withTableBorder maw="30rem">
        <TableTbody>
          <TableTr>
            <TableTh>ANR</TableTh>
            <TableTd>depuis 2010</TableTd>
          </TableTr>
          <TableTr>
            <TableTh>Union européenne</TableTh>
            <TableTd>depuis 2014 (Horizon 2020, Horizon Europe)</TableTd>
          </TableTr>
        </TableTbody>
      </Table>
      <Text size="sm" mt="md">
        Les choix de méthode et leurs effets sont détaillés sur la page {lien("/methode", "Méthode")}.
      </Text>
    </>
  );
}
