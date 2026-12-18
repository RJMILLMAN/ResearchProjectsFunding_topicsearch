"use client";

// Choix du périmètre (périmètres par tutelles, 17/12/2026) : un menu déroulant sous le champ, sans fenêtre, qui
// descend dans les niveaux (grand établissement et universités associées, périmètres, établissements, organismes ou
// facultés, laboratoires). Choix unique ou multiple ; « Valider » applique le choix. Règles de sélection :
// lib/perimetres.ts.
import { ActionIcon, Autocomplete, Button, Checkbox, Group, Input, Loader, Popover, ScrollArea, Stack, type ComboboxItem, type OptionsFilter } from "@mantine/core";
import { IconChevronDown, IconMinus, IconPlus, IconSearch } from "@tabler/icons-react";
import { useMemo, useState } from "react";
import { GE, arbre, basculer, chemins, coche, libelleSelection, ordonner, partiel, type Branche, type LienLabo, type NoeudBrut } from "@/lib/perimetres";
import classes from "./SelecteurPerimetre.module.css";

const sansAccent = (s: string) => s.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();

// Suggestions sans accents ni casse, sur tous les niveaux
const filtreSansAccent: OptionsFilter = ({ options, search }) => {
  const q = sansAccent(search.trim());
  const garde = (o: ComboboxItem) => sansAccent(o.label).includes(q);
  return options
    .map((o) => ("items" in o ? { ...o, items: o.items.filter((i) => garde(i as ComboboxItem)) } : o))
    .filter((o) => ("items" in o ? o.items.length > 0 : garde(o as ComboboxItem)));
};

const depart = (codes: string[]) => new Set(codes.length === 1 && codes[0] === GE ? [] : codes);

export default function SelecteurPerimetre({
  noeuds,
  liens,
  valeur,
  onValider,
  enAttente = false,
}: {
  noeuds: NoeudBrut[];
  liens: LienLabo[];
  valeur: string[];
  onValider: (codes: string[]) => void;
  enAttente?: boolean; // page en cours de calcul après « Valider »
}) {
  const racines = useMemo(() => arbre(noeuds, liens), [noeuds, liens]);
  const ch = useMemo(() => chemins(racines), [racines]);
  const libelle = useMemo(() => new Map(noeuds.map((n) => [n.node_code, n.label])), [noeuds]);
  const [ouvert, setOuvert] = useState(false);
  // Menu décoché par défaut (demande du porteur du 18/12/2026) : quand la page montre le grand établissement par défaut,
  // aucune case n'est cochée, pour choisir directement un périmètre, un établissement ou un laboratoire ; valider sans
  // rien cocher revient au grand établissement.
  const [sel, setSel] = useState<Set<string>>(depart(valeur));
  const [deplies, setDeplies] = useState<Set<string>>(new Set(["GE"]));
  const [recherche, setRecherche] = useState("");

  // Choix validé affiché tout de suite, pendant que la page se recalcule
  const [valide, setValide] = useState<string[]>(valeur);
  const resume = libelleSelection(valide, (c) => libelle.get(c));
  const changer = (chemin: string[]) => setSel((s) => basculer(racines, s, chemin));
  const deplier = (cle: string) =>
    setDeplies((d) => {
      const n = new Set(d);
      if (n.has(cle)) n.delete(cle);
      else n.add(cle);
      return n;
    });

  function ligne(b: Branche, chemin: string[], profondeur: number, sansEnfants = false) {
    const cle = chemin.join("/");
    const ouvre = b.enfants.length > 0 && !sansEnfants;
    const estDeplie = deplies.has(cle);
    return (
      <div key={cle}>
        <Group className={classes.ligne} style={{ "--profondeur": profondeur } as React.CSSProperties} gap="xs" wrap="nowrap" justify="space-between">
          <Checkbox
            label={b.libelle}
            checked={coche(sel, b.code, ch)}
            indeterminate={partiel(sel, b, ch)}
            onChange={() => changer(chemin)}
            classNames={{ label: profondeur === 0 ? classes.racine : undefined }}
          />
          {ouvre && (
            <ActionIcon
              variant="default"
              size="sm"
              aria-label={`${estDeplie ? "Replier" : "Déplier"} ${b.libelle}`}
              aria-expanded={estDeplie}
              onClick={() => deplier(cle)}
            >
              {estDeplie ? <IconMinus size={14} /> : <IconPlus size={14} />}
            </ActionIcon>
          )}
        </Group>
        {ouvre && estDeplie && b.enfants.map((e) => ligne(e, [...chemin, e.code], profondeur + 1))}
      </div>
    );
  }

  // Recherche avec suggestions (autocomplétion) sur tous les niveaux : choisir une suggestion la coche et déplie
  // l'arbre jusqu'à elle
  const suggestions = useMemo(() => {
    const vus = new Map<string, string>(); // libellé affiché -> code
    const niveaux: Record<string, string[]> = { "Périmètres": [], "Établissements, organismes et facultés": [], "Laboratoires": [] };
    const visite = (b: Branche, profondeur: number) => {
      const groupe = profondeur <= 1 ? "Périmètres" : b.code.startsWith("LABO-") ? "Laboratoires" : "Établissements, organismes et facultés";
      if (![...vus.values()].includes(b.code)) {
        const nom = vus.has(b.libelle) ? `${b.libelle} (${groupe.toLowerCase()})` : b.libelle;
        vus.set(nom, b.code);
        niveaux[groupe].push(nom);
      }
      b.enfants.forEach((e) => visite(e, profondeur + 1));
    };
    racines.forEach((r) => visite(r, 0));
    const data = Object.entries(niveaux).map(([group, items]) => ({ group, items: [...items].sort((x, y) => x.localeCompare(y, "fr")) }));
    return { data, code: vus };
  }, [racines]);

  function choisir(nom: string) {
    const code = suggestions.code.get(nom);
    const chemin = code ? ch.get(code)?.[0] : undefined;
    if (!code || !chemin) return;
    if (!coche(sel, code, ch)) changer(chemin);
    setDeplies((d) => new Set([...d, ...chemin.slice(0, -1).map((_, i) => chemin.slice(0, i + 1).join("/"))]));
    // Le champ reçoit le libellé choisi après cet appel : il est vidé au tour suivant
    setTimeout(() => setRecherche(""), 0);
  }

  return (
    <Input.Wrapper label="Périmètre" labelElement="div" id="perimetre-choix">
      <Popover
        opened={ouvert}
        onChange={(o) => {
          setOuvert(o);
          if (!o) {
            setSel(depart(valide));
            setRecherche("");
          }
        }}
        position="bottom-start"
        middlewares={{ flip: false, shift: true }}
        width="target"
        shadow="md"
      >
        <Popover.Target>
          <Input
            component="button"
            type="button"
            pointer
            aria-haspopup="dialog"
            aria-expanded={ouvert}
            aria-labelledby="perimetre-choix-label"
            rightSection={enAttente ? <Loader size={14} aria-label="Calcul en cours" /> : <IconChevronDown size={16} />}
            rightSectionPointerEvents="none"
            onClick={() => setOuvert((o) => !o)}
          >
            <span className={classes.resume}>{resume.charAt(0).toUpperCase() + resume.slice(1)}</span>
          </Input>
        </Popover.Target>
        <Popover.Dropdown p="sm" miw={320}>
          <Stack gap="sm">
            <Autocomplete
              aria-label="Rechercher un périmètre, un établissement ou un laboratoire"
              placeholder="Rechercher un laboratoire, un organisme…"
              leftSection={<IconSearch size={16} />}
              data={suggestions.data}
              value={recherche}
              onChange={setRecherche}
              onOptionSubmit={choisir}
              filter={filtreSansAccent}
              limit={12}
              comboboxProps={{ withinPortal: false }}
              // Suggestions seulement quand on tape : à l'ouverture du menu, l'arbre reste visible
              dropdownOpened={recherche.trim().length > 0}
            />
            <ScrollArea.Autosize mah={360} type="auto" offsetScrollbars>
              <div role="group" aria-label="Périmètres institutionnels">
                {/* Premier niveau (demande du porteur du 17/12/2026) : grand établissement et universités associées,
                    puis chaque périmètre, séparés par un trait */}
                {racines.map((r) => ligne(r, [r.code], 0, r.code === GE))}
                {(racines.find((r) => r.code === GE)?.enfants ?? []).map((g) => (
                  <div key={g.code}>
                    <div className={classes.separateur} role="separator" />
                    {ligne(g, [GE, g.code], 0)}
                  </div>
                ))}
              </div>
            </ScrollArea.Autosize>
            <Button
              fullWidth
              onClick={() => {
                const codes = ordonner(racines, sel);
                setOuvert(false);
                setValide(codes.length ? codes : [GE]);
                onValider(codes.length ? codes : [GE]);
              }}
            >
              Valider
            </Button>
          </Stack>
        </Popover.Dropdown>
      </Popover>
    </Input.Wrapper>
  );
}
