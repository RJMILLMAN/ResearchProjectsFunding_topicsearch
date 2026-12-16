// En-tête du tableau de bord : ce que fait l'outil, quelles données ; détails en bulles (i). Le mode d'emploi est
// une visite guidée (bouton), qui reprend aussi l'aide « Partager une sélection ».
import { Box, Group, Text, Title } from "@mantine/core";
import LienInterne from "@/components/LienInterne";
import { CHARTE } from "@/charte";
import Info from "./Info/Info";
import VisiteGuidee from "./VisiteGuidee";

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
      <Text size="sm" maw="46rem">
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
      <Group gap="sm" mt="sm">
        <VisiteGuidee />
        <Text size="sm">
          <LienInterne href="/methode" size="sm">
            Méthode
          </LienInterne>{" "}
          ·{" "}
          <LienInterne href="/sources" size="sm">
            Sources
          </LienInterne>
        </Text>
      </Group>
    </Box>
  );
}
