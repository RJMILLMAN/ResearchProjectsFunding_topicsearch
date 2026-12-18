"use client";

// Recherche avancée (demande du porteur du 18/12/2026) : des lignes « opérateur, champ, termes », sur le modèle des
// requêtes thématiques versionnées ; « Ajouter une ligne » et « Effacer ». Règles : lib/avancee.ts. Le formulaire de
// la page envoie les lignes (Filtres.tsx).
import { ActionIcon, Button, Group, Input, Select, Stack, Text, Textarea } from "@mantine/core";
import { IconPlus, IconRestore, IconTrash } from "@tabler/icons-react";
import { CHAMPS, OPERATEURS, type Champ, type LigneAvancee, type Operateur } from "@/lib/avancee";
import classes from "./RechercheAvancee.module.css";

export const LIGNE_VIDE: LigneAvancee = { o: "ET", c: "tous", t: "" };

export default function RechercheAvancee({
  lignes,
  onChange,
  onEffacer,
  theme,
}: {
  lignes: LigneAvancee[];
  onChange: (lignes: LigneAvancee[]) => void;
  onEffacer: () => void;
  theme?: string | null; // libellé du thème versionné montré ligne à ligne
}) {
  const changer = (i: number, l: Partial<LigneAvancee>) =>
    onChange(lignes.map((x, j) => (j === i ? { ...x, ...l, libelle: undefined } : x)));
  const retirer = (i: number) => onChange(lignes.length > 1 ? lignes.filter((_, j) => j !== i) : [LIGNE_VIDE]);

  return (
    <Stack gap="xs">
      {theme && (
        <Text size="sm">
          Requête du thème « {theme} », ligne à ligne. Elle donne les mêmes projets que le thème ; une ligne modifiée remplace le
          thème par cette recherche avancée.
        </Text>
      )}
      <div role="group" aria-label="Lignes de la recherche avancée">
        <div className={`${classes.ligne} ${classes.entete}`} aria-hidden>
          <Input.Label labelElement="div" className={classes.op}>
            Opérateur
          </Input.Label>
          <Input.Label labelElement="div" className={classes.champ}>
            Champ
          </Input.Label>
          <Input.Label labelElement="div" className={classes.termes}>
            Termes
          </Input.Label>
        </div>
        {lignes.map((l, i) => (
          <div key={i} className={classes.ligne}>
            {l.libelle && (
              <Text size="xs" className={classes.libelle}>
                {l.libelle}
              </Text>
            )}
            {i === 0 ? (
              <span className={classes.op} />
            ) : (
              <Select
                className={classes.op}
                aria-label={`Opérateur de la ligne ${i + 1}`}
                data={OPERATEURS}
                value={l.o}
                onChange={(v) => v && changer(i, { o: v as Operateur })}
                allowDeselect={false}
              />
            )}
            <Select
              className={classes.champ}
              aria-label={`Champ de la ligne ${i + 1}`}
              data={CHAMPS}
              value={l.c}
              onChange={(v) => v && changer(i, { c: v as Champ })}
              allowDeselect={false}
            />
            <Textarea
              className={classes.termes}
              aria-label={`Termes de la ligne ${i + 1}`}
              placeholder={i === 0 ? 'handicap OR "situation de handicap"' : "autism* OR TDAH"}
              value={l.t}
              onChange={(e) => changer(i, { t: e.currentTarget.value })}
              autosize
              minRows={1}
              maxRows={4}
            />
            <ActionIcon className={classes.retirer} variant="default" size="lg" aria-label={`Retirer la ligne ${i + 1}`} onClick={() => retirer(i)}>
              <IconTrash size={16} />
            </ActionIcon>
          </div>
        ))}
      </div>
      <Group gap="sm">
        <Button variant="default" size="xs" leftSection={<IconPlus size={14} />} onClick={() => onChange([...lignes, { ...LIGNE_VIDE }])}>
          Ajouter une ligne
        </Button>
        <Button variant="default" size="xs" leftSection={<IconRestore size={14} />} onClick={onEffacer}>
          Effacer
        </Button>
      </Group>
      <Text size="xs">
        Variantes séparées par OR ; un terme de plusieurs mots ou entre guillemets est cherché tel quel ; un astérisque final
        accepte toutes les terminaisons (autis*). Mot entier, sans tenir compte des majuscules. Les lignes se lisent de haut en
        bas : ET (les deux), OU (l&apos;une ou l&apos;autre), SAUF (exclut).
      </Text>
    </Stack>
  );
}
