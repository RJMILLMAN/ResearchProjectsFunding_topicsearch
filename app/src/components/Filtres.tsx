"use client";

// Formulaire de recherche simplifié (docs/tableau-de-bord.md, section 2) : recherche, périmètre dans un menu
// déroulant par niveaux (périmètres par tutelles, SelecteurPerimetre), période, financeur ; dispositif, type et rôle
// repliés sous « Plus de filtres ». Les filtres restent dans l'adresse de la page.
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
import { useMemo, useRef, useState, useTransition } from "react";
import { clics } from "@/lib/clics";
import { ANNEE_MIN, ANNEE_MAX, ROLES, avec, type Filtres } from "@/lib/filtres";
import type { OptionsAffichage } from "@/lib/requetes";
import { REQUETES, requete as requeteVersionnee } from "@/lib/thematiques";
import { lignesDeRequete, memeLignes, sansLibelles, type LigneAvancee } from "@/lib/avancee";
import Info from "./Info/Info";
import RechercheAvancee, { LIGNE_VIDE } from "./RechercheAvancee";
import CopierLien from "./CopierLien";
import SelecteurPerimetre from "./SelecteurPerimetre";

const sansAccent = (s: string) => s.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();

// Recherche sans accents ni casse dans les listes déroulantes (laboratoires, dispositifs)
const filtreSansAccent: OptionsFilter = ({ options, search }) => {
  const q = sansAccent(search.trim());
  const garde = (o: ComboboxItem) => sansAccent(o.label).includes(q);
  return options
    .map((o) => ("items" in o ? { ...o, items: o.items.filter((i) => garde(i as ComboboxItem)) } : o))
    .filter((o) => ("items" in o ? o.items.length > 0 : garde(o as ComboboxItem)));
};

// Adresse de la recherche avancée : JSON ; au-delà de 1 500 caractères (requête versionnée modifiée), compressé
// (deflate brut, base64url, préfixe « z ») pour rester sous la limite de longueur des adresses
async function encoder(lignes: LigneAvancee[]): Promise<string> {
  const json = JSON.stringify(sansLibelles(lignes));
  if (json.length <= 1500 || typeof CompressionStream === "undefined") return json;
  const flux = new Blob([json]).stream().pipeThrough(new CompressionStream("deflate-raw"));
  const octets = new Uint8Array(await new Response(flux).arrayBuffer());
  let bin = "";
  for (const b of octets) bin += String.fromCharCode(b);
  return `z${btoa(bin).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "")}`;
}

const lignesTheme = (code: string | null, confiance: string | null) => {
  const r = code ? requeteVersionnee(code) : undefined;
  return r ? lignesDeRequete(r.blocs, confiance === "haute") : [];
};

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
  const formulaire = useRef<HTMLFormElement>(null);
  // Navigation en transition : le menu montre le choix validé et un indicateur pendant le calcul de la page
  const [enAttente, demarrerTransition] = useTransition();
  const choixPerimetre = useRef<string[]>(filtres.perimetre);
  const [theme, setTheme] = useState<string | null>(filtres.requete || null);
  const [confiance, setConfiance] = useState<string | null>(filtres.confiance || null);
  // Recherche avancée : lignes de l'adresse, sinon celles du thème versionné choisi (transparence de la requête)
  const [lignes, setLignes] = useState<LigneAvancee[]>(
    filtres.avancee.length ? filtres.avancee : filtres.requete ? lignesTheme(filtres.requete, filtres.confiance) : [{ ...LIGNE_VIDE }],
  );
  const [avancee, { toggle: basculerAvancee, open: ouvrirAvancee }] = useDisclosure(filtres.avancee.length > 0 || !!filtres.requete);
  const choisirTheme = (code: string | null, conf: string | null) => {
    setTheme(code);
    setConfiance(code ? conf : null);
    setLignes(code ? lignesTheme(code, conf) : [{ ...LIGNE_VIDE }]);
    if (code) ouvrirAvancee();
  };
  const issuDuTheme = !!theme && memeLignes(lignes, lignesTheme(theme, confiance));
  const plusActifs = filtres.dispositif.length + filtres.type.length + filtres.role.length > 0 || !!filtres.requete;
  const [plus, { toggle: basculerPlus }] = useDisclosure(plusActifs);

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

  const perimetre = () => choixPerimetre.current.join(",") || "GE";

  async function envoyer(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const data = new FormData(e.currentTarget);
    data.set("perimetre", perimetre());
    // Lignes du thème inchangées : le thème versionné s'applique (calcul du pipeline) ; lignes modifiées : la recherche
    // avancée le remplace
    const utiles = lignes.filter((l) => l.t.trim());
    data.delete("av");
    if (utiles.length && !issuDuTheme) {
      data.set("av", await encoder(utiles));
      data.delete("requete");
      data.delete("confiance");
    }
    const p = new URLSearchParams();
    for (const [k, v] of data.entries()) {
      const s = String(v).trim();
      if (s && !(k === "perimetre" && s === "GE") && !(k === "debut" && s === String(ANNEE_MIN))) p.set(k, s);
    }
    const q = p.toString();
    demarrerTransition(() => router.push(q ? `${action}?${q}` : action));
  }

  const un = (v: string[]) => (v.length === 1 ? v[0] : v.length > 1 ? v.join(",") : null);

  return (
    <Paper component="section" withBorder p="md" aria-label="Recherche et filtres">
      <form ref={formulaire} method="get" action={action} onSubmit={envoyer}>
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
              rightSection={
                <Info libelle="Opérateurs de la recherche">
                  Opérateurs admis : OR entre deux variantes (climat OR climate) ; guillemets pour une expression exacte
                  (« imagerie médicale ») ; un tiret devant un mot pour l&apos;exclure (-cancer). Les mots sont cherchés par leur
                  racine, en français et en anglais, dans les titres, résumés et mots-clés ; un acronyme proche est aussi
                  retenu. Pour choisir le champ ou chercher un mot exact : recherche avancée.
                </Info>
              }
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
            <SelecteurPerimetre
              noeuds={options.noeuds}
              liens={options.liens}
              valeur={filtres.perimetre}
              enAttente={enAttente}
              onValider={(codes) => {
                choixPerimetre.current = codes;
                formulaire.current?.requestSubmit();
              }}
            />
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
            <UnstyledButton onClick={basculerAvancee} aria-expanded={avancee} aria-controls="recherche-avancee">
              <Group gap={4} c="charte" fz="sm" wrap="nowrap" align="flex-start">
                {avancee ? <IconChevronDown size={16} /> : <IconChevronRight size={16} />}
                Recherche avancée : champs et opérateurs
              </Group>
            </UnstyledButton>
            <Collapse expanded={avancee} id="recherche-avancee">
              <Paper withBorder p="sm" mt="sm">
                <RechercheAvancee
                  lignes={lignes}
                  onChange={setLignes}
                  onEffacer={() => choisirTheme(null, null)}
                  theme={issuDuTheme && theme ? requeteVersionnee(theme)?.libelle : null}
                />
              </Paper>
            </Collapse>
          </div>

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
                      onChange={(v) => choisirTheme(v, confiance)}
                      placeholder="Aucun"
                      clearable
                    />
                    <Select
                      label="Confiance du thème"
                      name="confiance"
                      data={[{ value: "haute", label: "Haute : terme dans le titre ou les mots-clés" }]}
                      value={confiance}
                      onChange={(v) => choisirTheme(theme, v)}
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
