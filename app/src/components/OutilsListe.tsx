"use client";

// Filtres du tableau des projets (tableau de bord, page Projets) : financeur, année d'appel et rôle du périmètre,
// écrits dans l'adresse comme ceux du formulaire, donc appliqués aussi aux chiffres, graphiques et exports ; bouton
// « Réinitialiser les filtres » qui revient à la sélection par défaut.
import { Button, Group, Select } from "@mantine/core";
import { IconRestore } from "@tabler/icons-react";
import { useRouter } from "next/navigation";
import { ANNEE_MAX, ANNEE_MIN, ROLES, avec, estDefaut, type Filtres } from "@/lib/filtres";
import type { OptionsAffichage } from "@/lib/requetes";

const ANNEES = Array.from({ length: Math.min(ANNEE_MAX, new Date().getFullYear() + 1) - ANNEE_MIN + 1 }, (_, i) =>
  String(Math.min(ANNEE_MAX, new Date().getFullYear() + 1) - i),
);

export default function OutilsListe({ action, filtres, options }: { action: string; filtres: Filtres; options: OptionsAffichage }) {
  const router = useRouter();
  const aller = (change: Partial<Filtres>) => router.push(`${action}${avec(filtres, change)}`);
  const annee = filtres.debut !== null && filtres.debut === filtres.fin ? String(filtres.debut) : null;
  return (
    <Group gap="sm" align="flex-end" mb="sm" aria-label="Filtres du tableau des projets" role="group">
      <Select
        size="xs"
        label="Financeur"
        placeholder="Tous"
        data={options.financeurs.map((f) => ({ value: f.funder_id, label: f.name }))}
        value={filtres.financeur.length === 1 ? filtres.financeur[0] : null}
        onChange={(v) => aller({ financeur: v ? [v] : [] })}
        clearable
        w={220}
        comboboxProps={{ width: 300, position: "bottom-start" }}
      />
      <Select
        size="xs"
        label="Année d'appel"
        placeholder="Toutes"
        data={ANNEES}
        value={annee}
        onChange={(v) => aller(v ? { debut: Number(v), fin: Number(v) } : { debut: ANNEE_MIN, fin: null })}
        clearable
        searchable
        w={130}
      />
      <Select
        size="xs"
        label="Rôle du périmètre"
        placeholder="Tous"
        data={Object.entries(ROLES).map(([value, label]) => ({ value, label }))}
        value={filtres.role.length === 1 ? filtres.role[0] : null}
        onChange={(v) => aller({ role: v ? [v] : [] })}
        clearable
        w={170}
      />
      <Button
        size="xs"
        variant="default"
        leftSection={<IconRestore size={14} />}
        onClick={() => router.push(action)}
        disabled={estDefaut(filtres)}
      >
        Réinitialiser les filtres
      </Button>
    </Group>
  );
}
