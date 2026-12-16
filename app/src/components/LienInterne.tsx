"use client";

// Lien vers une page de l'application, au style Mantine (Anchor) avec la navigation de Next.js (Link).
// Composant client : une page serveur ne peut pas passer Link en propriété « component » à un composant Mantine.
import { Anchor, type AnchorProps } from "@mantine/core";
import Link from "next/link";

type Props = AnchorProps & { href: string; title?: string; children: React.ReactNode };

export default function LienInterne({ href, children, ...rest }: Props) {
  return (
    <Anchor component={Link} href={href} {...rest}>
      {children}
    </Anchor>
  );
}
