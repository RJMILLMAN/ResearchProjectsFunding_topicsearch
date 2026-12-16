"use client";

// Cadre des pages : en-tête à la couleur de la charte avec le logo clair et la navigation (menu repliable sur
// téléphone), contenu, pied de page avec le logo foncé, la date de mise à jour et les licences.
import { Anchor, AppShell, Box, Burger, Container, Group, NavLink, Stack, Text, UnstyledButton } from "@mantine/core";
import { useDisclosure } from "@mantine/hooks";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { CHARTE } from "@/charte";
import classes from "./Cadre.module.css";

const LIENS = [
  { href: "/", label: "Tableau de bord" },
  { href: "/projets", label: "Projets" },
  { href: "/dispositifs", label: "Dispositifs" },
  { href: "/methode", label: "Méthode" },
  { href: "/sources", label: "Sources" },
];

const actif = (path: string, href: string) => path === href || (href !== "/" && path.startsWith(`${href}/`));

export default function Cadre({ miseAJour, children }: { miseAJour: string; children: React.ReactNode }) {
  const [ouvert, { toggle, close }] = useDisclosure();
  const path = usePathname();
  const logo = CHARTE.logos;
  return (
    <AppShell header={{ height: 76 }} navbar={{ width: 260, breakpoint: "md", collapsed: { desktop: true, mobile: !ouvert } }}>
      <a className={classes.evitement} href="#contenu">
        Aller au contenu
      </a>
      <AppShell.Header bg="charte" withBorder={false}>
        <Container size="xl" h="100%">
          <Group h="100%" justify="space-between" wrap="nowrap">
            <UnstyledButton component={Link} href="/" className={classes.marque} onClick={close}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={logo.clair.src} alt={CHARTE.nom} height={46} width={Math.round(46 * logo.clair.ratio)} />
              <Text component="span" visibleFrom="sm" className={classes.nomOutil}>
                Projets de recherche financés
              </Text>
            </UnstyledButton>
            <Group component="nav" aria-label="Navigation principale" gap="lg" visibleFrom="md">
              {LIENS.map((l) => (
                <Anchor
                  key={l.href}
                  component={Link}
                  href={l.href}
                  className={classes.lien}
                  data-actif={actif(path, l.href) || undefined}
                  aria-current={actif(path, l.href) ? "page" : undefined}
                  underline="never"
                >
                  {l.label}
                </Anchor>
              ))}
            </Group>
            <Burger opened={ouvert} onClick={toggle} hiddenFrom="md" color="white" aria-label="Ouvrir le menu" />
          </Group>
        </Container>
      </AppShell.Header>
      <AppShell.Navbar p="md" aria-label="Navigation principale">
        {LIENS.map((l) => (
          <NavLink
            key={l.href}
            component={Link}
            href={l.href}
            label={l.label}
            active={actif(path, l.href)}
            variant="filled"
            onClick={close}
          />
        ))}
      </AppShell.Navbar>
      <AppShell.Main>
        <Container size="xl" component="main" id="contenu" py="xl">
          {children}
        </Container>
        <Box component="footer" className={classes.pied}>
          <Container size="xl" py="lg">
            <Stack gap={6} align="flex-start">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={logo.fonce.src} alt={CHARTE.nom} height={44} width={Math.round(44 * logo.fonce.ratio)} className={classes.logoPied} />
              <Text size="sm">
                Version de démonstration, mise à jour le {miseAJour}. Données ouvertes de l&apos;ANR, de la Commission
                européenne (CORDIS) et du ministère chargé de la recherche (scanR, PCRI).
              </Text>
              <Text size="sm">
                Données dérivées publiées sous licence <span className={classes.insecable}>ODbL 1.0</span>, avec mention
                des producteurs (détail sur la page{" "}
                <Anchor component={Link} href="/sources" size="sm">
                  Sources
                </Anchor>
                ).
              </Text>
            </Stack>
          </Container>
        </Box>
      </AppShell.Main>
    </AppShell>
  );
}
