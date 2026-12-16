"use client";

// Bulle d'information (i) : le texte s'ouvre au survol, au focus clavier ou au toucher, sans allonger la page.
import { ActionIcon, Tooltip } from "@mantine/core";
import { IconInfoCircle } from "@tabler/icons-react";
import classes from "./Info.module.css";

export default function Info({ children, libelle = "En savoir plus" }: { children: React.ReactNode; libelle?: string }) {
  return (
    <Tooltip
      label={children}
      multiline
      w={340}
      withArrow
      events={{ hover: true, focus: true, touch: true }}
      classNames={{ tooltip: classes.bulle }}
    >
      <ActionIcon variant="transparent" size="sm" aria-label={libelle} className={classes.icone}>
        <IconInfoCircle size={18} stroke={1.8} />
      </ActionIcon>
    </Tooltip>
  );
}
