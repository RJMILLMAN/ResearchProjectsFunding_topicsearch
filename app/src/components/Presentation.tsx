// En-tête des pages du tableau de bord : ce que fait l'outil, quelles données, comment s'en servir ; détails en
// bulles (i) pour garder la section courte.
import { Anchor, Box, SimpleGrid, Text, Title } from "@mantine/core";
import LienInterne from "@/components/LienInterne";
import { CHARTE } from "@/charte";
import Info from "./Info/Info";

export default function Presentation({ miseAJour }: { miseAJour: string | null }) {
  return (
    <Box component="header" mb="lg">
      <Title order={1} c="charte" mb={4}>
        Projets de recherche financés · {CHARTE.nom}
      </Title>
      <Text size="lg" maw="46rem" mb="sm">
        Retrouver, compter et explorer les projets de recherche financés auxquels participent les laboratoires et les
        établissements de l&apos;{CHARTE.nom}, à partir de données publiques.
      </Text>
      <SimpleGrid cols={{ base: 1, md: 2 }} spacing="xl" verticalSpacing="xs">
        <Text size="sm">
          <strong>Les données.</strong> Projets de l&apos;ANR depuis 2010 et de la Commission européenne depuis 2014,
          complétés par scanR, mis à jour le {miseAJour ?? "?"}.{" "}
          <Info libelle="Sources">
            Sources ouvertes : ANR (data.gouv.fr, data.anr.fr), Commission européenne (PCRI du ministère, CORDIS), scanR.
            Données dérivées publiées sous licence ODbL. Détail sur la page Sources.
          </Info>{" "}
          Chaque projet est compté une fois, puis rattaché aux laboratoires par leurs identifiants.{" "}
          <Info libelle="Méthode de rattachement">
            Rattachement par identifiant exact (RNSR, SIREN, PIC, ROR, Paysage), par la succession d&apos;un laboratoire
            fermé publiée par le RNSR, ou par un nom reconnu d&apos;établissement du site (à valider). Un organisme national
            (CNRS, CEA…) sans laboratoire identifié n&apos;est pas compté : il est montré à part. Rien n&apos;est jamais
            rattaché « au plus probable ». Détail sur la page Méthode.
          </Info>
        </Text>
        <Text size="sm">
          <strong>Mode d&apos;emploi.</strong> 1. Cherchez des mots ou choisissez un périmètre, une période, un
          financeur. 2. Lisez les chiffres et les graphiques ; un clic sur une barre affine la sélection. 3. Ouvrez la
          liste, une fiche projet, ou exportez (CSV, PNG).{" "}
          <Info libelle="Partager une sélection">
            L&apos;adresse de la page contient tous vos filtres : copiez-la (bouton « Copier le lien ») pour retrouver ou
            partager exactement la même vue.
          </Info>{" "}
          <LienInterne href="/methode" size="sm">
            Méthode
          </LienInterne>{" "}
          ·{" "}
          <LienInterne href="/sources" size="sm">
            Sources
          </LienInterne>
        </Text>
      </SimpleGrid>
    </Box>
  );
}
