"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const LINKS = [
  { href: "/", label: "Tableau de bord" },
  { href: "/projets", label: "Projets" },
  { href: "/dispositifs", label: "Dispositifs" },
  { href: "/methode", label: "Méthode" },
  { href: "/sources", label: "Sources" },
];

export default function Nav() {
  const path = usePathname();
  return (
    <nav className="main" aria-label="Navigation principale">
      <ul>
        {LINKS.map((l) => (
          <li key={l.href}>
            <Link href={l.href} aria-current={path === l.href || (l.href !== "/" && path.startsWith(`${l.href}/`)) ? "page" : undefined}>
              {l.label}
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}
