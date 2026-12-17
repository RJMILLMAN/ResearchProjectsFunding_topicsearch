// Tableau de bord (docs/tableau-de-bord.md) : présentation, recherche et filtres, chiffres clés, graphiques au choix
// (modèle des diapositives institutionnelles), méthode, liste des projets ; assistant à venir en colonne de droite.
import type { Metadata } from "next";
import { Anchor, Group, Paper, Text, Title } from "@mantine/core";
import LienInterne from "@/components/LienInterne";
import AccueilReferentiels from "@/components/AccueilReferentiels";
import { Avis, Chiffres, FormulaireEtExport, GrilleGraphiques, PageOutils, TitreSection } from "@/components/Blocs";
import Filtres from "@/components/Filtres";
import Graphique, { type Point } from "@/components/Graphique";
import Info from "@/components/Info/Info";
import ListeProjets from "@/components/ListeProjets";
import OutilsListe from "@/components/OutilsListe";
import Presentation from "@/components/Presentation";
import t from "@/components/Texte/Texte.module.css";
import { nomCourt } from "@/lib/couleurs";
import { fmt } from "@/lib/data";
import { avec, versQuery } from "@/lib/filtres";
import { sousTitrePerimetres, titreGraphique } from "@/lib/perimetres";
import { contexte, meur, pct, pluriel, raisonIndisponible, type SearchParams } from "@/lib/page";
import { liste, vueEnsemble, type VueEnsemble } from "@/lib/requetes";
import { graphiques, NOTE_AIDE, noteSource, series } from "@/lib/vue";
import { libelleRequete } from "@/lib/thematiques";

// Toujours rendue à la demande : les filtres sont dans l'adresse, les résultats de la base en cache une heure.
export const dynamic = "force-dynamic";

export const metadata: Metadata = { title: "Tableau de bord" };

export default async function Accueil({ searchParams }: { searchParams: SearchParams }) {
  const ctx = await contexte(searchParams);
  if (!ctx.ok) return <AccueilReferentiels raison={ctx.raison} />;
  const { filtres: f, options, ignores } = ctx;
  let v: VueEnsemble;
  let projets: Awaited<ReturnType<typeof liste>>;
  try {
    [v, projets] = await Promise.all([vueEnsemble(f), liste({ ...f, page: 1 })]);
  } catch (e) {
    return <AccueilReferentiels raison={raisonIndisponible(e)} />;
  }
  const c = v.chiffres;
  const source = noteSource(f, options, v.miseAJour);
  const g = graphiques(v, f, "/");
  const premier = v.financeurs[0];
  const premiereFamille = [...g.familles].sort((a, b) => b.valeur - a.valeur)[0];
  const premierLabo = [...g.labos].reduce((m, p) => m.set(p.cle, { ...p, valeur: (m.get(p.cle)?.valeur ?? 0) + p.valeur }), new Map<string, Point>());
  const labo1 = [...premierLabo.values()].sort((a, b) => b.valeur - a.valeur)[0];

  return (
    <PageOutils assistant="Tableau de bord" exporter={versQuery(f)}>
      <Presentation miseAJour={v.miseAJour} />
      <FormulaireEtExport query={versQuery(f)}>
        <Filtres key={versQuery(f)} action="/" filtres={f} options={options} ignores={ignores} />
      </FormulaireEtExport>

      <Chiffres
        items={[
          {
            valeur: fmt(c.n_projets),
            libelle: (
              <>
                <LienInterne href={`/projets${versQuery(f)}`} inherit>
                  {c.n_projets > 1 ? "projets financés" : "projet financé"}
                </LienInterne>
                , compté{c.n_projets > 1 ? "s" : ""} une fois{" "}
                <Info libelle="Unité de compte">
                  Un projet est compté une fois, même s&apos;il réunit plusieurs laboratoires du périmètre.
                </Info>
              </>
            ),
          },
          { valeur: fmt(c.n_participations), libelle: "participations de laboratoires ou d'établissements du périmètre" },
          {
            valeur: meur(c.aide_recue),
            libelle: (
              <>
                d&apos;aide reçue par le périmètre{" "}
                <Info libelle="Montant">
                  Somme des aides versées aux participations du périmètre, connue pour {pct(c.n_part_aide, c.n_participations)}{" "}
                  d&apos;entre elles. L&apos;aide totale d&apos;un projet, tous partenaires confondus, figure sur sa fiche.{" "}
                  {NOTE_AIDE}
                  {c.aide_a_defaut ? ` Dans cette sélection, ${meur(c.aide_a_defaut)} viennent de scanR.` : ""}
                </Info>
              </>
            ),
          },
          {
            valeur: fmt(c.n_dispositifs),
            libelle: `${c.n_dispositifs > 1 ? "dispositifs" : "dispositif"}, ${pluriel(c.n_financeurs, "financeur")}`,
          },
        ]}
      />
      {v.centres !== null && v.centres > 0 && (
        <Avis>
          <strong>Périmètre à 14 : {pluriel(v.centres, "projet")} de plus</strong> si l&apos;on compte aussi les centres
          des organismes nationaux du site (CEA Saclay, Inria Saclay…) sans laboratoire identifié, montrés à part.
        </Avis>
      )}

      {f.requete && (
        <Avis>
          <strong>Thème : {libelleRequete(f.requete, f.confiance)}.</strong> Mêmes termes et mêmes règles que le rapport de
          couverture : confiance haute quand un terme figure dans le titre ou les mots-clés, faible quand seules les
          expressions du résumé correspondent.{" "}
          <Anchor href={`https://github.com/RJMILLMAN/ResearchProjectsFunding_topicsearch/blob/main/config/requetes/${f.requete}.yaml`} size="sm">
            Termes de la requête
          </Anchor>
        </Avis>
      )}

      <GrilleGraphiques>
        <Graphique
            titre="Projets par année d'appel"
            sousTitre={g.pic ? `Pic en ${g.pic.annee} : ${pluriel(g.pic.n, "projet")}` : undefined}
            source={source}
            types={["courbe", "barres"]}
            points={g.annees}
            courbes={series(v)}
            temporel
            fichier="projets-par-annee"
          />
        <Graphique
            titre="Répartition des projets par financeur"
            sousTitre={premier ? `${nomCourt(premier.cle)} : ${pct(premier.n_projets, c.n_projets)} des projets` : undefined}
            source={source}
            types={["anneau", "barres"]}
            points={g.financeurs}
            fichier="projets-par-financeur"
          />
        <Graphique
            titre="Montant des projets par année d'appel"
            sousTitre="Aide reçue par le périmètre, selon l'année d'appel du projet"
            source={`${source} · ${NOTE_AIDE}`}
            types={["barres"]}
            points={g.montantsAnnees}
            temporel
            euros
            fichier="montants-par-annee"
          />
        <Graphique
            titre="Montant des projets par financeur"
            sousTitre={g.montantsFinanceurs[0] ? `${g.montantsFinanceurs[0].libelle} : ${pct(g.montantsFinanceurs[0].valeur, c.aide_recue ?? 0)} de l'aide reçue` : undefined}
            source={`${source} · ${NOTE_AIDE}`}
            types={["anneau", "barres"]}
            points={g.montantsFinanceurs}
            euros
            fichier="montants-par-financeur"
          />
        <Graphique
            titre={titreGraphique(v.vuePerimetres)}
            sousTitre={sousTitrePerimetres(v)}
            source={`${source} · Un projet compte dans chaque périmètre où il a une participation${v.vuePerimetres.type === "base" ? " ; vue de base : tous les périmètres, quel que soit le choix du menu" : ""}`}
            types={["barres"]}
            points={g.noeuds}
            ordreFixe={v.vuePerimetres.type === "base"}
            detail={g.noeudsDetail.length ? { libelle: "Détail par établissement", points: g.noeudsDetail } : undefined}
            max={15}
            fichier="perimetres-institutionnels"
          />
        <Graphique
            titre="Laboratoires présents dans le plus de projets"
            sousTitre={labo1 ? `${labo1.libelle} en tête (${pluriel(labo1.valeur, "projet")})` : undefined}
            source={source}
            types={["barres"]}
            points={g.labos}
            filtreGroupe={{ libelle: "Financeur" }}
            max={10}
            fichier="laboratoires"
          />
        <Graphique
            titre="Dispositifs de financement"
            sousTitre={premiereFamille ? `En tête : ${premiereFamille.libelle} (${pluriel(premiereFamille.valeur, "projet")})` : undefined}
            source={`${source} · Dispositifs regroupés par libellé, toutes années d'appel (AAPG 2014 à 2026 réunis) · DIM Île-de-France, INCa et Anses : dispositif non publié`}
            types={["barres", "bulles"]}
            points={g.familles}
            cellules={g.cellules}
            filtreGroupe={{ libelle: "Financeur" }}
            max={10}
            fichier="dispositifs"
          />
        <Graphique
            titre="Thématiques des financeurs"
            sousTitre="Comités de l'ANR, actions et piliers européens, tels que publiés"
            source={source}
            types={["barres"]}
            points={g.themes}
            filtreGroupe={{ libelle: "Financeur", defaut: "ANR", tous: false }}
            notes={g.notesThemes}
            max={10}
            fichier="thematiques"
          />
        <Graphique
            titre="Thèmes des projets"
            sousTitre={
              g.sujets[0]
                ? `${g.sujets[0].libelle} en tête : ${pluriel(g.sujets[0].valeur, "projet")}`
                : "Thèmes en cours de calcul"
            }
            source={`${source} · Thèmes calculés pour ${pluriel(v.classes, "projet")} sur ${fmt(c.n_projets)} (${pct(v.classes, c.n_projets)}), au plus trois par projet, d'après le titre, les mots-clés et le résumé, dans la taxonomie OpenAlex (méthode crisalid-taxi, modèle multilingual-e5-small) · Libellés traduits en français par un modèle servi par ILaaS, en anglais quand la traduction manque`}
            types={["barres"]}
            points={g.sujets}
            filtreGroupe={{ libelle: "Domaine" }}
            max={15}
            fichier="themes-des-projets"
            renvoi={{ libelle: "Méthode des thèmes", href: "/methode#themes" }}
          />
        <Graphique
            titre="Champs disciplinaires des projets"
            sousTitre={g.champs[0] ? `${g.champs[0].libelle} en tête : ${pluriel(g.champs[0].valeur, "projet")}` : undefined}
            source={`${source} · Champs de la taxonomie OpenAlex ; un projet compte dans chaque champ de ses thèmes`}
            renvoi={{ libelle: "Méthode des thèmes", href: "/methode#themes" }}
            types={["barres"]}
            points={g.champs}
            filtreGroupe={{ libelle: "Domaine" }}
            max={15}
            fichier="champs-des-projets"
          />
      </GrilleGraphiques>

      <Paper component="section" withBorder p="md" maw="46rem" aria-labelledby="methode-titre">
        <Group gap={4} wrap="nowrap">
          <Title order={2} size="h5" id="methode-titre">
            Choix de méthode
          </Title>
          <Info libelle="Détail des proportions">
            {v.methode.revue.map((r) => (
              <span key={r.motif} className={t.bloc}>
                {pluriel(r.n_participations, "participation")} en revue ({r.motif.replaceAll("_", " ")}) : non comptées,
                sur l&apos;ensemble de la base.
              </span>
            ))}
          </Info>
        </Group>
        <Text size="sm" mt={4}>
          Parmi les {fmt(c.n_projets)} projets : {pluriel(v.methode.alias_seul, "projet")} ({pct(v.methode.alias_seul, c.n_projets)}) ne
          tiennent au périmètre que par un nom d&apos;établissement reconnu, à valider
          {v.methode.ua_seule > 0 ? (
            <>
              {" "};{" "}{pluriel(v.methode.ua_seule, "projet")} que par l&apos;UVSQ ou l&apos;Université d&apos;Évry sans laboratoire.{" "}
            </>
          ) : (
            ". "
          )}
          <LienInterne href="/methode" size="sm">
            Méthode complète
          </LienInterne>
        </Text>
      </Paper>

      <section aria-labelledby="liste-titre" data-visite="liste">
        <TitreSection
          id="liste-titre"
          titre={`Projets (${fmt(projets.total)})`}
          liens={
            <>
              <LienInterne href={`/projets${versQuery(f)}`} size="sm">
                voir toute la liste
              </LienInterne>{" "}
              ·{" "}
              <Anchor href={`/projets/export${versQuery(f)}`} download size="sm">
                exporter (CSV)
              </Anchor>
            </>
          }
        />
        <OutilsListe action="/" filtres={f} options={options} />
        <ListeProjets lignes={projets.lignes.slice(0, 20)} />
      </section>
    </PageOutils>
  );
}
