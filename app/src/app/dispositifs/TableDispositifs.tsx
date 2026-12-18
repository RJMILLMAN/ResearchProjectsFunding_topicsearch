"use client";

// Table des dispositifs de la sélection : recherche dans les libellés, codes, familles et programmes (sans tenir compte
// des accents), filtre par financeur, tri par colonne, export CSV. Le code mène à la page Projets filtrée.
import { Anchor, Button, Group, Select, Table, Text, TextInput, UnstyledButton } from "@mantine/core";
import { IconArrowDown, IconArrowUp, IconDownload, IconSearch } from "@tabler/icons-react";
import Link from "next/link";
import { useMemo, useState } from "react";
import t from "@/components/Texte/Texte.module.css";
import { montant } from "@/lib/montants";

export type Rang = {
  id: string;
  libelle: string;
  code: string | null;
  famille: string;
  financeur: string;
  programme: string;
  debut: number | null;
  fin: number | null;
  n_projets: number;
  n_participations: number;
  aide: number | null;
  href: string | null;
};

type Colonne = "libelle" | "financeur" | "annees" | "n_projets" | "n_participations" | "aide";
const fmt = (n: number) => new Intl.NumberFormat("fr-FR").format(n);
// « 0 € », euros sous 0,5 M€, millions au-delà (lib/montants.ts)
const meur = (v: number | null) => montant(v);
const sansAccent = (s: string) => s.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();

export default function TableDispositifs({ lignes }: { lignes: Rang[] }) {
  const [texte, setTexte] = useState("");
  const [financeur, setFinanceur] = useState<string | null>(null);
  const [tri, setTri] = useState<{ col: Colonne; desc: boolean }>({ col: "n_projets", desc: true });
  const financeurs = useMemo(() => [...new Set(lignes.map((l) => l.financeur))], [lignes]);

  const visibles = useMemo(() => {
    const mots = sansAccent(texte).split(/\s+/).filter(Boolean);
    const garde = lignes.filter(
      (l) =>
        (!financeur || l.financeur === financeur) &&
        mots.every((m) => sansAccent(`${l.libelle} ${l.code ?? ""} ${l.famille} ${l.programme}`).includes(m)),
    );
    const val = (l: Rang): number | string =>
      tri.col === "libelle" ? sansAccent(l.libelle) : tri.col === "financeur" ? l.financeur : tri.col === "annees" ? (l.debut ?? 0) : (l[tri.col] ?? -1);
    return [...garde].sort((a, b) => {
      const x = val(a);
      const y = val(b);
      const c = typeof x === "number" && typeof y === "number" ? x - y : String(x).localeCompare(String(y), "fr");
      return tri.desc ? -c : c;
    });
  }, [lignes, texte, financeur, tri]);

  function exporter() {
    const entete = ["Dispositif", "Code", "Famille", "Financeur", "Programme", "Première année", "Dernière année", "Projets", "Participations du périmètre", "Aide reçue (euros)"];
    const echap = (v: string | number | null) => {
      const s = v === null ? "" : String(v);
      return /[";\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
    };
    const corps = visibles.map((l) =>
      [l.libelle, l.code, l.famille, l.financeur, l.programme, l.debut, l.fin, l.n_projets, l.n_participations, l.aide === null ? null : Math.round(l.aide)]
        .map(echap)
        .join(";"),
    );
    const blob = new Blob(["﻿" + [entete.join(";"), ...corps].join("\r\n")], { type: "text/csv" });
    const a = document.createElement("a");
    a.download = "dispositifs.csv";
    a.href = URL.createObjectURL(blob);
    a.click();
  }

  const entete = (col: Colonne, libelle: string, num = false) => (
    <Table.Th scope="col" ta={num ? "right" : undefined} aria-sort={tri.col === col ? (tri.desc ? "descending" : "ascending") : "none"}>
      <UnstyledButton fw={600} fz="sm" onClick={() => setTri({ col, desc: tri.col === col ? !tri.desc : num })}>
        <Group gap={4} wrap="nowrap" justify={num ? "flex-end" : undefined}>
          {libelle}
          {tri.col === col && (tri.desc ? <IconArrowDown size={14} /> : <IconArrowUp size={14} />)}
        </Group>
      </UnstyledButton>
    </Table.Th>
  );

  return (
    <>
      <Group gap="sm" align="flex-end" mb="sm">
        <TextInput
          type="search"
          label="Rechercher un dispositif"
          value={texte}
          onChange={(e) => setTexte(e.currentTarget.value)}
          placeholder="Libellé, code, programme (ex. ERC, JCJC, générique)"
          leftSection={<IconSearch size={16} />}
          miw={320}
        />
        {financeurs.length > 1 && (
          <Select
            label="Financeur"
            value={financeur}
            onChange={setFinanceur}
            data={financeurs}
            placeholder="Tous"
            clearable
          />
        )}
        <Button variant="default" leftSection={<IconDownload size={16} />} onClick={exporter}>
          Exporter la table (CSV)
        </Button>
        <Text size="sm" role="status">
          {fmt(visibles.length)} dispositif{visibles.length > 1 ? "s" : ""} affiché{visibles.length > 1 ? "s" : ""}
        </Text>
      </Group>
      <Table.ScrollContainer minWidth={760}>
        <Table withTableBorder verticalSpacing="xs" fz="sm" stickyHeader>
          <Table.Thead>
            <Table.Tr>
              {entete("libelle", "Dispositif")}
              <Table.Th scope="col">Code</Table.Th>
              {entete("financeur", "Financeur et programme")}
              {entete("annees", "Années d'appel")}
              {entete("n_projets", "Projets", true)}
              {entete("n_participations", "Participations", true)}
              {entete("aide", "Aide reçue", true)}
            </Table.Tr>
          </Table.Thead>
          <Table.Tbody>
            {visibles.map((l) => (
              <Table.Tr key={l.id || "aucun"}>
                <Table.Td>
                  {l.libelle}
                  {l.famille !== l.libelle && <Text size="xs">Famille : {l.famille}</Text>}
                </Table.Td>
                <Table.Td>
                  {l.href ? (
                    <Anchor component={Link} href={l.href} title="Voir les projets de ce dispositif" size="sm" fw={600}>
                      {l.code ?? l.id}
                    </Anchor>
                  ) : (
                    <Text span size="sm">—</Text>
                  )}
                </Table.Td>
                <Table.Td>
                  {l.financeur}
                  <Text size="xs">{l.programme}</Text>
                </Table.Td>
                <Table.Td>{l.debut === null ? "" : l.debut === l.fin ? l.debut : `${l.debut}-${l.fin}`}</Table.Td>
                <Table.Td ta="right">
                  {l.href ? (
                    <Anchor component={Link} href={l.href} size="sm">
                      {fmt(l.n_projets)}
                    </Anchor>
                  ) : (
                    fmt(l.n_projets)
                  )}
                </Table.Td>
                <Table.Td ta="right">{fmt(l.n_participations)}</Table.Td>
                <Table.Td ta="right" className={t.insecable}>
                  {meur(l.aide)}
                </Table.Td>
              </Table.Tr>
            ))}
          </Table.Tbody>
        </Table>
      </Table.ScrollContainer>
    </>
  );
}
