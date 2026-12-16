// Fiche projet, sur le modèle des pages projets de l'ANR (S12, ex. https://anr.fr/ProjetIA-22-PETQ-0006) : titre,
// mots-clés, résumé, informations générales, consortium (organisations, jamais de personnes), liens utiles et
// provenance. Chiffres clés et répartition de l'aide quand la source la publie par partenaire.
import type { Metadata } from "next";
import {
  Anchor,
  Badge,
  Box,
  Group,
  List,
  ListItem,
  Spoiler,
  Table,
  TableScrollContainer,
  TableTbody,
  TableTd,
  TableTh,
  TableThead,
  TableTr,
  Text,
  Title,
} from "@mantine/core";
import LienInterne from "@/components/LienInterne";
import { notFound } from "next/navigation";
import { CHARTE } from "@/charte";
import t from "@/components/Texte/Texte.module.css";
import { Avis, Chiffres, PageOutils } from "@/components/Blocs";
import Graphique, { type Point } from "@/components/Graphique";
import Info from "@/components/Info/Info";
import { PRUNE } from "@/lib/couleurs";
import { fmt, nomSource } from "@/lib/data";
import { eur, meur, pct, raisonIndisponible } from "@/lib/page";
import { fiche, type Fiche } from "@/lib/requetes";
import { champFr } from "@/lib/openalex";
import { NOTE_AIDE } from "@/lib/vue";

type Params = Promise<{ id: string }>;
const GRIS = CHARTE.series.autre;

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  return { title: decodeURIComponent((await params).id) };
}

// Liens publics construits depuis l'identifiant du financeur (catalogue : S12 ANR, S27 CORDIS, S06 HAL)
function liens(p: Fiche["projet"]): { libelle: string; href: string }[] {
  const code = p.project_id.split(":").slice(1).join(":");
  const out: { libelle: string; href: string }[] = [];
  if (p.funder_id === "ANR" && /^ANR-\d{2}-/.test(code)) {
    const pia = p.programme === "PIA / France 2030";
    out.push({
      libelle: "Fiche du projet sur le site de l'ANR",
      href: pia ? `https://anr.fr/ProjetIA-${code.replace(/^ANR-/, "")}` : `https://anr.fr/Projet-${code}`,
    });
    out.push({
      libelle: "Publications déposées dans HAL qui citent le projet",
      href: `https://hal.science/search/index/?q=${encodeURIComponent(`anrProjectReference_s:"${code}"`)}`,
    });
  }
  if (p.funder_id === "EC" && /^\d+$/.test(code)) {
    out.push({ libelle: "Fiche du projet sur CORDIS", href: `https://cordis.europa.eu/project/id/${code}` });
  }
  if (p.grant_doi) out.push({ libelle: `DOI du financement : ${p.grant_doi}`, href: `https://doi.org/${p.grant_doi}` });
  return out;
}

function duree(debut: string | null, fin: string | null): string | null {
  if (!debut || !fin) return null;
  const [jd, md, ad] = debut.split("/").map(Number);
  const [jf, mf, af] = fin.split("/").map(Number);
  const mois = (af - ad) * 12 + (mf - md) + (jf >= jd ? 1 : 0);
  return mois > 0 ? `${mois} mois` : null;
}

export default async function FicheProjet({ params }: { params: Params }) {
  const id = decodeURIComponent((await params).id);
  if (!/^[A-Z0-9_-]{2,16}:[^\s]{1,80}$/.test(id)) notFound();
  let fp: Fiche | null;
  try {
    fp = await fiche(id);
  } catch (e) {
    return <Avis>{raisonIndisponible(e)}</Avis>;
  }
  if (!fp) notFound();
  const p = fp.projet;
  const code = p.project_id.split(":").slice(1).join(":");
  const parts = fp.participations;
  const duPerimetre = parts.filter((a) => a.perimetre);
  const aidePerimetre = duPerimetre.reduce((s, a) => s + (a.funded_amount ?? 0), 0);
  const avecAide = parts.filter((a) => a.funded_amount !== null && a.funded_amount > 0);
  const coordinateur = parts.find((a) => a.role === "coordinateur");
  const pAide: Point[] = avecAide.map((a, i) => ({
    cle: String(i),
    libelle:
      (a.laboratoires && a.laboratoires !== a.organisation ? `${a.laboratoires} (${a.organisation})` : a.organisation) +
      (a.aide_source_defaut ? " · scanR" : ""),
    valeur: Math.round(a.funded_amount ?? 0),
    couleur: a.perimetre ? PRUNE : GRIS,
  }));
  // Garde : la somme des aides publiées pour le périmètre ne peut pas dépasser l'aide totale du projet
  const partCoherente = !!p.aide_totale && aidePerimetre > 0 && aidePerimetre <= p.aide_totale * 1.001;
  const incoherente = !!p.aide_totale && aidePerimetre > p.aide_totale * 1.001;
  const d = duree(p.start_date, p.end_date);
  const motsCles = [...(p.keywords ?? []), ...(p.funder_classification ?? []).map((c) => c.replace(/\*$/, ""))];
  const ls = liens(p);

  const titreSection = (id: string, titre: string, info?: React.ReactNode) => (
    <Group gap={4} mt="xl" mb="sm" wrap="nowrap">
      <Title order={2} size="h3" id={id}>
        {titre}
      </Title>
      {info}
    </Group>
  );
  const ns = CHARTE.nomCourt;

  return (
    <PageOutils assistant="Projets">
      <Box component="article">
        <LienInterne href="/projets" size="sm">
          ← Liste des projets
        </LienInterne>
        <Text c="charte" fw={600} size="sm" tt="uppercase" mt="md">
          {p.financeur ?? p.funder_id}
          {p.programme ? ` · ${p.programme}` : ""}
          {p.call_year ? ` · appel ${p.call_year}` : ""}
        </Text>
        <Title order={1} mb={4}>
          {p.title || p.acronym || p.project_id}
        </Title>
        {p.acronym && (
          <Text size="lg" fw={600}>
            {p.acronym}
          </Text>
        )}
        {p.title_en && p.title_en !== p.title && <Text size="sm">{p.title_en}</Text>}
        {motsCles.length > 0 && (
          <Group component="ul" gap={6} my="sm" p={0} aria-label="Mots-clés et classement du financeur" className={t.liste}>
            {motsCles.map((m) => (
              <Badge component="li" key={m} variant="outline">
                {m}
              </Badge>
            ))}
          </Group>
        )}

        <Chiffres
          items={[
            { valeur: meur(p.aide_totale), libelle: "aide totale du projet, tous partenaires" },
            { valeur: fmt(parts.length), libelle: `partenaires, dont ${fmt(duPerimetre.length)} du périmètre ${ns}` },
            {
              valeur: duPerimetre.some((a) => a.funded_amount !== null) ? meur(aidePerimetre) : "non publiée",
              libelle: `aide reçue par le périmètre${partCoherente && p.aide_totale ? `, ${pct(aidePerimetre, p.aide_totale)} du projet` : ""}`,
            },
            { valeur: String(d ?? p.call_year ?? "?"), libelle: d ? "de durée" : "année d'appel (durée non publiée)" },
          ]}
        />

        {fp.themes.length > 0 && (
          <section aria-labelledby="themes">
            {titreSection(
              "themes",
              "Thèmes (taxonomie OpenAlex)",
              <Info libelle="Thèmes OpenAlex">
                Thèmes calculés d&apos;après le titre, les mots-clés et le résumé : similarité avec les 4 516 thèmes
                d&apos;OpenAlex (méthode crisalid-taxi, modèle multilingual-e5-small), au plus trois au-dessus du seuil.
                Libellés traduits en français par un modèle de langage servi par ILaaS, libellé anglais d'OpenAlex entre parenthèses ; libellé anglais seul quand la traduction n'a pas été retenue.
              </Info>,
            )}
            <List type="ordered" spacing={4}>
              {fp.themes.map((t) => (
                <ListItem key={t.label}>
                  <strong>{t.label}</strong>
                  {t.label_en && (
                    <Text span size="sm" lang="en">
                      {" "}
                      ({t.label_en})
                    </Text>
                  )}
                  <Text span size="sm">
                    {" "}
                    · {champFr(t.field)} · {t.subfield} · similarité {t.score.toFixed(2).replace(".", ",")}
                  </Text>
                </ListItem>
              ))}
            </List>
          </section>
        )}

        {p.abstract && (
          <section aria-labelledby="resume">
            {titreSection("resume", "Résumé")}
            <Text maw="46rem">{p.abstract}</Text>
            {p.abstract_en && (
              <Box mt="sm" maw="46rem">
                <Text size="sm" fw={600}>
                  Résumé en anglais
                </Text>
                <Spoiler maxHeight={0} showLabel="Afficher" hideLabel="Masquer">
                  <Text lang="en">{p.abstract_en}</Text>
                </Spoiler>
              </Box>
            )}
          </section>
        )}

        <section aria-labelledby="infos">
          {titreSection("infos", "Informations générales")}
          <Table variant="vertical" layout="fixed" withTableBorder maw="46rem" fz="sm">
            <TableTbody>
              <TableTr>
                <TableTh w={220}>Référence</TableTh>
                <TableTd>{code}</TableTd>
              </TableTr>
              <TableTr>
                <TableTh>Financeur</TableTh>
                <TableTd>{p.financeur ?? p.funder_id}</TableTd>
              </TableTr>
              <TableTr>
                <TableTh>Dispositif</TableTh>
                <TableTd>
                  {p.dispositif ?? "non publié par la source"}
                  {p.dispositif_code && p.dispositif && !p.dispositif.includes(p.dispositif_code) && (
                    <Text span size="xs">
                      {" "}
                      · code {p.dispositif_code}
                    </Text>
                  )}
                  {p.instrument_detail ? ` · ${p.instrument_detail}` : ""}
                </TableTd>
              </TableTr>
              <TableTr>
                <TableTh>Année d&apos;appel</TableTh>
                <TableTd>{p.call_year ?? "non publiée"}</TableTd>
              </TableTr>
              <TableTr>
                <TableTh>Dates</TableTh>
                <TableTd>
                  {p.start_date ? `début ${p.start_date}` : "début non publié"},{" "}
                  {p.end_date ? `fin ${p.end_date}` : "fin non publiée par la source"}
                  {p.funder_id === "ANR" && !p.end_date && (
                    <>
                      {" "}
                      <Info libelle="Date de fin ANR">
                        Les jeux de données ouverts de l&apos;ANR ne publient pas la date de fin des projets : la durée se lit
                        sur la fiche du site de l&apos;ANR.
                      </Info>
                    </>
                  )}
                </TableTd>
              </TableTr>
              <TableTr>
                <TableTh>Aide totale</TableTh>
                <TableTd>
                  {eur(p.aide_totale)}
                  {p.cout_total ? (
                    <Text span size="xs">
                      {" "}
                      · coût total {eur(p.cout_total)}
                    </Text>
                  ) : null}
                </TableTd>
              </TableTr>
              <TableTr>
                <TableTh>Organisation coordinatrice</TableTh>
                <TableTd>{coordinateur ? coordinateur.laboratoires ?? coordinateur.organisation : "non publiée"}</TableTd>
              </TableTr>
            </TableTbody>
          </Table>
        </section>

        {fp.centre && (
          <Avis>
            Un centre d&apos;organisme national implanté sur le site participe à ce projet sans laboratoire identifié : il est
            compté à part du périmètre.
          </Avis>
        )}

        <section aria-labelledby="consortium">
          {titreSection(
            "consortium",
            "Consortium",
            <Info libelle="Partenaires">
              Organisations partenaires telles que publiées par le financeur, sans nom de personne. Le laboratoire est indiqué
              quand le rattachement au périmètre est établi par un identifiant ; sinon la participation reste en revue.
            </Info>,
          )}
          {incoherente && (
            <Avis>
              La somme des aides publiées pour les partenaires du périmètre dépasse l&apos;aide totale du projet : une
              même aide peut être publiée pour une tutelle et pour son laboratoire. La part du périmètre n&apos;est pas
              calculée.
            </Avis>
          )}
          {pAide.length > 1 && (
            <Box mb="md">
              <Graphique
                titre={`Aide reçue par partenaire (en prune : partenaires du périmètre ${ns} ; en gris : les autres)`}
                sousTitre={
                  partCoherente && p.aide_totale ? `Le périmètre reçoit ${pct(aidePerimetre, p.aide_totale)} de l'aide` : undefined
                }
                fichier={`aide-par-partenaire-${code.toLowerCase()}`}
                source={`Source : ${[...new Set(fp.sources.map((s) => nomSource(s.source_id)))].join(", ")} · ${code}${
                  parts.some((a) => a.aide_source_defaut) ? " · montants marqués « scanR » : repris de scanR" : ""
                }`}
                types={["barres"]}
                points={pAide}
                max={15}
                euros
              />
            </Box>
          )}
          <TableScrollContainer minWidth={640}>
            <Table withTableBorder verticalSpacing="xs" fz="sm">
              <TableThead>
                <TableTr>
                  <TableTh scope="col">Partenaire</TableTh>
                  <TableTh scope="col">Rôle</TableTh>
                  <TableTh scope="col" ta="right">
                    <Group gap={2} justify="flex-end" wrap="nowrap">
                      Aide reçue <Info libelle="Source du montant">{NOTE_AIDE}</Info>
                    </Group>
                  </TableTh>
                  <TableTh scope="col">Sources</TableTh>
                </TableTr>
              </TableThead>
              <TableTbody>
                {parts.map((a, i) => (
                  <TableTr key={i}>
                    <TableTd>
                      {a.laboratoires ?? a.organisation}
                      {a.perimetre && (
                        <Badge size="sm" ml={6}>
                          {ns}
                        </Badge>
                      )}
                      {a.laboratoires && a.laboratoires !== a.organisation && <Text size="xs">{a.organisation}</Text>}
                    </TableTd>
                    <TableTd>{a.role ?? ""}</TableTd>
                    <TableTd ta="right" className={t.insecable}>
                      {eur(a.funded_amount)}
                      {a.aide_source_defaut && <Text size="xs">scanR</Text>}
                    </TableTd>
                    <TableTd>
                      <Text size="xs">{[...new Set((a.source_ids ?? []).map(nomSource))].join(", ")}</Text>
                    </TableTd>
                  </TableTr>
                ))}
              </TableTbody>
            </Table>
          </TableScrollContainer>
        </section>

        {ls.length > 0 && (
          <section aria-labelledby="liens">
            {titreSection("liens", "Liens utiles")}
            <List spacing={4}>
              {ls.map((l) => (
                <ListItem key={l.href}>
                  <Anchor href={l.href} rel="noopener" target="_blank">
                    {l.libelle}
                  </Anchor>
                </ListItem>
              ))}
            </List>
          </section>
        )}

        <section aria-labelledby="provenance">
          {titreSection("provenance", "Provenance")}
          <List size="sm" spacing={4}>
            {fp.sources.map((s) => (
              <ListItem key={`${s.source_id}|${s.source_record_id}`}>
                <LienInterne href={`/sources#${s.source_id}`} size="sm">
                  {nomSource(s.source_id)}
                </LienInterne>
                , enregistrement {s.source_record_id}, lu le {s.fetched_at}
              </ListItem>
            ))}
          </List>
        </section>
      </Box>
    </PageOutils>
  );
}
