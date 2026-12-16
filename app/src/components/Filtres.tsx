"use client";

// Formulaire de recherche simplifié (docs/tableau-de-bord.md, section 2) : recherche, périmètre en deux temps
// (niveau puis sous-périmètre), laboratoires en recherche déroulante à choix multiple, période, financeur ;
// dispositif, type et rôle repliés sous « Plus de filtres ». Les filtres restent dans l'adresse de la page.
import {
  Alert,
  Anchor,
  Button,
  Collapse,
  Group,
  Input,
  MultiSelect,
  NumberInput,
  Paper,
  Pill,
  Select,
  SimpleGrid,
  Stack,
  Text,
  TextInput,
  UnstyledButton,
  type ComboboxItem,
  type OptionsFilter,
} from "@mantine/core";
import { useDisclosure } from "@mantine/hooks";
import { IconChevronDown, IconChevronRight, IconSearch } from "@tabler/icons-react";
import { useRouter } from "next/navigation";
import { useMemo, useState } from "react";
import { clics } from "@/lib/clics";
import { ANNEE_MIN, ANNEE_MAX, ROLES, avec, type Filtres } from "@/lib/filtres";
import type { OptionsAffichage } from "@/lib/requetes";
import { REQUETES } from "@/lib/thematiques";
import CopierLien from "./CopierLien";

type Niveau = "GE" | "GE-NOEUD" | "PE" | "ETAB" | "LABO";
const NIVEAUX: { value: Niveau; label: string }[] = [
  { value: "GE", label: "Tout le grand établissement" },
  { value: "PE", label: "Université (établissement principal)" },
  { value: "ETAB", label: "Établissements-composantes" },
  { value: "GE-NOEUD", label: "Regroupements du grand établissement" },
  { value: "LABO", label: "Laboratoires" },
];

const sansAccent = (s: string) => s.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();

// Recherche sans accents ni casse dans les listes déroulantes (laboratoires, dispositifs)
const filtreSansAccent: OptionsFilter = ({ options, search }) => {
  const q = sansAccent(search.trim());
  const garde = (o: ComboboxItem) => sansAccent(o.label).includes(q);
  return options
    .map((o) => ("items" in o ? { ...o, items: o.items.filter((i) => garde(i as ComboboxItem)) } : o))
    .filter((o) => ("items" in o ? o.items.length > 0 : garde(o as ComboboxItem)));
};

function niveauInitial(perimetre: string[], echelle: (c: string) => string | undefined): Niveau {
  if (perimetre.length === 1 && perimetre[0] === "GE") return "GE";
  const e = perimetre[0] === "LABO" ? "LABO" : echelle(perimetre[0]);
  if (e === "LABO") return "LABO";
  if (perimetre[0] === "PE" || e === "PE") return "PE";
  if (perimetre[0] === "ETAB" || e === "ETAB") return "ETAB";
  return "GE-NOEUD";
}

export default function Filtres({
  action,
  filtres,
  options,
  ignores,
}: {
  action: string;
  filtres: Filtres;
  options: OptionsAffichage;
  ignores: string[];
}) {
  const router = useRouter();
  const echelleDe = useMemo(() => new Map(options.noeuds.map((n) => [n.node_code, n.scale_code])), [options.noeuds]);
  const [niveau, setNiveau] = useState<Niveau>(niveauInitial(filtres.perimetre, (c) => echelleDe.get(c)));
  const [sousPerimetre, setSousPerimetre] = useState<string | null>(
    filtres.perimetre.length === 1 && !filtres.perimetre[0].startsWith("LABO-") && echelleDe.has(filtres.perimetre[0])
      ? filtres.perimetre[0]
      : null,
  );
  const [labos, setLabos] = useState<string[]>(filtres.perimetre.filter((c) => c.startsWith("LABO-")));
  const [theme, setTheme] = useState<string | null>(filtres.requete || null);
  const plusActifs = filtres.dispositif.length + filtres.type.length + filtres.role.length > 0 || !!filtres.requete;
  const [plus, { toggle: basculerPlus }] = useDisclosure(plusActifs);

  const noeudsDe = (e: string) => options.noeuds.filter((n) => n.scale_code === e).map((n) => ({ value: n.node_code, label: n.label }));
  const laboratoires = useMemo(() => noeudsDe("LABO"), [options.noeuds]);
  const dispositifs = useMemo(
    () =>
      [...new Set(options.dispositifs.map((d) => d.programme ?? "Autres"))].map((prog) => ({
        group: prog,
        items: options.dispositifs
          .filter((d) => (d.programme ?? "Autres") === prog)
          .map((d) => ({
            value: d.id,
            label:
              d.niveau === "programme" ? `${d.label} (tout le programme)` : d.label.includes(d.code) ? d.label : `${d.label} · ${d.code}`,
          })),
      })),
    [options.dispositifs],
  );

  function perimetre(): string {
    if (niveau === "GE") return "GE";
    if (niveau === "LABO") return labos.length ? labos.join(",") : "LABO";
    if (niveau === "GE-NOEUD") return sousPerimetre || "GE";
    return sousPerimetre || niveau;
  }

  function envoyer(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const data = new FormData(e.currentTarget);
    data.set("perimetre", perimetre());
    const p = new URLSearchParams();
    for (const [k, v] of data.entries()) {
      const s = String(v).trim();
      if (s && !(k === "perimetre" && s === "GE") && !(k === "debut" && s === String(ANNEE_MIN))) p.set(k, s);
    }
    const q = p.toString();
    router.push(q ? `${action}?${q}` : action);
  }

  const un = (v: string[]) => (v.length === 1 ? v[0] : v.length > 1 ? v.join(",") : null);

  return (
    <Paper component="section" withBorder p="md" aria-label="Recherche et filtres">
      <form method="get" action={action} onSubmit={envoyer}>
        <Stack gap="md">
          <Group gap="xs" wrap="nowrap" align="flex-start">
            <TextInput
              id="q"
              type="search"
              name="q"
              defaultValue={filtres.q}
              aria-label="Rechercher"
              placeholder="Rechercher dans les titres, résumés et mots-clés (ex. climat, « imagerie médicale »)"
              leftSection={<IconSearch size={16} />}
              flex={1}
            />
            <Button type="submit">Rechercher</Button>
          </Group>
          {options.requetesActives && (
            <Text size="xs" mt={-8}>
              Exemple :{" "}
              <Anchor href={`${action}?requete=handicap&debut=2022&fin=2026`} size="xs">
                projets de recherche liés au handicap, 2022-2026
              </Anchor>
            </Text>
          )}

          <SimpleGrid cols={{ base: 1, sm: 2, lg: 3 }} spacing="sm">
            <Select
              label="Périmètre"
              data={NIVEAUX}
              value={niveau}
              allowDeselect={false}
              onChange={(v) => {
                setNiveau((v as Niveau) ?? "GE");
                setSousPerimetre(null);
              }}
            />
            {(niveau === "PE" || niveau === "ETAB" || niveau === "GE-NOEUD") && (
              <Select
                label="Sous-périmètre"
                data={noeudsDe(niveau === "GE-NOEUD" ? "GE" : niveau)}
                value={sousPerimetre}
                onChange={setSousPerimetre}
                placeholder={niveau === "GE-NOEUD" ? "Choisir un regroupement" : "Tous"}
                clearable
                searchable
                filter={filtreSansAccent}
                nothingFoundMessage="Aucun ensemble"
              />
            )}
            {niveau === "LABO" && (
              <MultiSelect
                id="labo-saisie"
                label="Laboratoires (choix multiple)"
                data={laboratoires}
                value={labos}
                onChange={setLabos}
                placeholder={labos.length ? "Ajouter un laboratoire" : "Sigle ou nom (tous si vide)"}
                searchable
                clearable
                filter={filtreSansAccent}
                limit={8}
                nothingFoundMessage="Aucun laboratoire"
              />
            )}
            <Input.Wrapper label="Années d'appel" labelElement="div">
              <Group gap="xs" grow wrap="nowrap">
                <NumberInput
                  aria-label="Année d'appel, de"
                  name="debut"
                  min={ANNEE_MIN}
                  max={ANNEE_MAX}
                  defaultValue={filtres.debut ?? ""}
                  placeholder={String(ANNEE_MIN)}
                  allowDecimal={false}
                  allowNegative={false}
                  hideControls
                  leftSection={<Text size="xs">de</Text>}
                />
                <NumberInput
                  aria-label="Année d'appel, à"
                  name="fin"
                  min={ANNEE_MIN}
                  max={ANNEE_MAX}
                  defaultValue={filtres.fin ?? ""}
                  placeholder="en cours"
                  allowDecimal={false}
                  allowNegative={false}
                  hideControls
                  leftSection={<Text size="xs">à</Text>}
                />
              </Group>
            </Input.Wrapper>
            <Select
              label="Financeur"
              name="financeur"
              data={options.financeurs.map((f) => ({ value: f.funder_id, label: f.name }))}
              defaultValue={un(filtres.financeur)}
              placeholder="Tous"
              clearable
            />
          </SimpleGrid>

          {clics(filtres).length > 0 && (
            <Group gap="xs">
              <Text size="sm">Choisi sur un graphique :</Text>
              {clics(filtres).map((c) => (
                <Pill
                  key={c.cle}
                  withRemoveButton
                  onRemove={() => router.push(`${action}${avec(filtres, { [c.cle]: "" })}`)}
                  removeButtonProps={{ "aria-label": `Retirer le filtre ${c.libelle}` }}
                >
                  {c.libelle} : {c.valeur}
                </Pill>
              ))}
              {filtres.thematique && <input type="hidden" name="thematique" value={filtres.thematique} />}
              {filtres.theme && <input type="hidden" name="theme" value={filtres.theme} />}
              {filtres.champ && <input type="hidden" name="champ" value={filtres.champ} />}
            </Group>
          )}

          <div>
            <UnstyledButton onClick={basculerPlus} aria-expanded={plus} aria-controls="plus-de-filtres">
              <Group gap={4} c="charte" fz="sm" wrap="nowrap" align="flex-start">
                {plus ? <IconChevronDown size={16} /> : <IconChevronRight size={16} />}
                {options.requetesActives ? "Plus de filtres : dispositif, type de projet, rôle, thème" : "Plus de filtres : dispositif, type de projet, rôle"}
              </Group>
            </UnstyledButton>
            <Collapse expanded={plus} id="plus-de-filtres">
              <SimpleGrid cols={{ base: 1, sm: 2, lg: 4 }} spacing="sm" mt="sm">
                <MultiSelect
                  label="Dispositifs"
                  name="dispositif"
                  data={dispositifs}
                  defaultValue={filtres.dispositif}
                  placeholder={filtres.dispositif.length ? undefined : "Tous"}
                  clearable
                  searchable
                  filter={filtreSansAccent}
                  nothingFoundMessage="Aucun dispositif"
                  comboboxProps={{ width: 420, position: "bottom-start" }}
                />
                <Select
                  label="Type de projet"
                  name="type"
                  data={options.types}
                  defaultValue={un(filtres.type)}
                  placeholder="Tous"
                  clearable
                />
                <Select
                  label="Rôle du périmètre"
                  name="role"
                  data={Object.entries(ROLES).map(([value, label]) => ({ value, label }))}
                  defaultValue={un(filtres.role)}
                  placeholder="Tous"
                  clearable
                />
                {options.requetesActives && (
                  <>
                    <Select
                      label="Thème (requête versionnée)"
                      name="requete"
                      data={REQUETES.map((r) => ({ value: r.code, label: r.libelle }))}
                      value={theme}
                      onChange={setTheme}
                      placeholder="Aucun"
                      clearable
                    />
                    <Select
                      label="Confiance du thème"
                      name="confiance"
                      data={[{ value: "haute", label: "Haute : terme dans le titre ou les mots-clés" }]}
                      defaultValue={filtres.confiance || null}
                      placeholder="Toutes"
                      clearable
                      disabled={!theme}
                    />
                  </>
                )}
              </SimpleGrid>
            </Collapse>
          </div>

          <Group gap="sm">
            <Button type="submit" variant="default">
              Appliquer
            </Button>
            <Anchor href={action} size="sm">
              Réinitialiser
            </Anchor>
            <CopierLien />
          </Group>
        </Stack>
        <input type="hidden" name="perimetre" value={perimetre()} />
      </form>
      {ignores.length > 0 && (
        <Alert color="yellow" mt="md" role="status">
          Filtres ignorés, valeurs inconnues : {ignores.join(" ; ")}.
        </Alert>
      )}
    </Paper>
  );
}
