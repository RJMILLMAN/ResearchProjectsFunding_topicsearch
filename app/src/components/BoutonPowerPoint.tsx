"use client";

// Bouton du rapport PowerPoint, avec ou sans détail financier (D-42) : l'interrupteur change l'adresse de l'export.
import { Button, Group, Stack, Switch } from "@mantine/core";
import { IconPresentation } from "@tabler/icons-react";
import { useState } from "react";

export default function BoutonPowerPoint({ query, aide }: { query: string; aide: React.ReactNode }) {
  const [finances, setFinances] = useState(true);
  const href = `/export/pptx${query}${finances ? "" : `${query ? "&" : "?"}finances=non`}`;
  return (
    <Stack gap={6}>
      <Group gap={6} wrap="nowrap">
        <Button component="a" href={href} download leftSection={<IconPresentation size={18} />} fullWidth>
          Rapport PowerPoint
        </Button>
        {aide}
      </Group>
      <Switch
        size="xs"
        label="Avec le détail financier (aide reçue)"
        checked={finances}
        onChange={(e) => setFinances(e.currentTarget.checked)}
      />
    </Stack>
  );
}
