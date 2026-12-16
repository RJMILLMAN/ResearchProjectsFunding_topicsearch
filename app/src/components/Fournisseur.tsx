"use client";

// Fournisseur Mantine côté client : le thème de la charte est construit ici (createTheme ne s'appelle pas côté serveur).
import { MantineProvider } from "@mantine/core";
import { resolver, theme } from "@/charte/theme";

export default function Fournisseur({ children }: { children: React.ReactNode }) {
  return (
    <MantineProvider theme={theme} cssVariablesResolver={resolver} forceColorScheme="light">
      {children}
    </MantineProvider>
  );
}
