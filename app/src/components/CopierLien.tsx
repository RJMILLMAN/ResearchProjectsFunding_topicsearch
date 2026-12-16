"use client";

// Copie l'adresse de la page, qui contient tous les filtres
import { Button, CopyButton } from "@mantine/core";
import { IconCheck, IconLink } from "@tabler/icons-react";
import { useEffect, useState } from "react";

export default function CopierLien() {
  const [adresse, setAdresse] = useState("");
  useEffect(() => setAdresse(window.location.href), []);
  return (
    <CopyButton value={adresse} timeout={2000}>
      {({ copied, copy }) => (
        <Button
          variant="default"
          leftSection={copied ? <IconCheck size={16} /> : <IconLink size={16} />}
          onClick={() => {
            setAdresse(window.location.href);
            copy();
          }}
        >
          {copied ? "Lien copié" : "Copier le lien"}
        </Button>
      )}
    </CopyButton>
  );
}
