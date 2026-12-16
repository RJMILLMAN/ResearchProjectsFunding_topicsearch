"use client";

// Colonne de droite : assistant (D-34). Une question en langage courant devient des filtres de l'adresse de la page,
// proposés par un modèle ouvert servi par ILaaS (fédération de l'ESR) et contrôlés comme une adresse tapée à la main.
// Le modèle ne lit pas la base et ne donne aucun chiffre : les chiffres sont ceux de la vue filtrée.
// Sans clé configurée, l'encart garde son texte d'attente.
import { Alert, Badge, Button, Drawer, Group, Input, Paper, Progress, Stack, Text, Textarea, Title } from "@mantine/core";
import { useDisclosure } from "@mantine/hooks";
import { IconListDetails, IconSparkles } from "@tabler/icons-react";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import Info from "./Info/Info";
import t from "./Texte/Texte.module.css";

type Resultat = { adresse: string; explication: string; resume?: string; ignores: string[]; restantes: number; question: string };
const MEMOIRE = "rpf-assistant-dernier";
const LONGUEUR_MAX = 400;

export default function Assistant({ page, disponible, quota }: { page: string; disponible: boolean; quota: number }) {
  const router = useRouter();
  const chemin = usePathname();
  const [question, setQuestion] = useState("");
  const [enCours, setEnCours] = useState(false);
  const [erreur, setErreur] = useState<string | null>(null);
  const [resultat, setResultat] = useState<Resultat | null>(null);
  const [detail, { open: ouvrirDetail, close: fermerDetail }] = useDisclosure(false);

  // Dernière réponse, gardée le temps de la session pour la retrouver après l'ouverture de la vue
  useEffect(() => {
    try {
      const v = sessionStorage.getItem(MEMOIRE);
      if (v) setResultat(JSON.parse(v) as Resultat);
    } catch {
      /* stockage indisponible : rien à afficher */
    }
  }, []);

  async function envoyer(e: React.FormEvent) {
    e.preventDefault();
    const q = question.trim();
    if (q.length < 3) {
      setErreur("Posez une question d'au moins quelques mots.");
      return;
    }
    setEnCours(true);
    setErreur(null);
    try {
      const r = await fetch("/api/assistant", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ question: q, page: ["/", "/projets", "/dispositifs"].includes(chemin) ? chemin : "/" }),
      });
      const j = await r.json().catch(() => ({ erreur: "Réponse illisible." }));
      if (!r.ok) {
        setErreur(j.erreur ?? "L'assistant ne répond pas pour le moment.");
        return;
      }
      const res: Resultat = { ...j, question: q };
      setResultat(res);
      try {
        sessionStorage.setItem(MEMOIRE, JSON.stringify(res));
      } catch {
        /* stockage indisponible */
      }
      router.push(res.adresse);
    } catch {
      setErreur("L'assistant ne répond pas pour le moment. Le formulaire reste disponible.");
    } finally {
      setEnCours(false);
    }
  }

  return (
    <Paper component="aside" withBorder p="md" aria-labelledby="assistant-titre">
      <Stack gap="sm">
        <Group gap={4} justify="space-between" wrap="nowrap">
          <Group gap={4} wrap="nowrap">
            <Title order={2} size="h5" id="assistant-titre">
              Assistant
            </Title>
            <Info libelle="Fonctionnement de l'assistant">
              {disponible ? (
                <>
                  L&apos;assistant traduit votre question en filtres du tableau de bord (mots recherchés, périmètre,
                  laboratoires, période, financeur, dispositif). Il repose sur un modèle de langage ouvert servi par ILaaS,
                  l&apos;infrastructure mutualisée de l&apos;enseignement supérieur et de la recherche, sur des serveurs
                  souverains. Il ne lit pas la base et ne donne aucun chiffre : les chiffres sont ceux de la vue filtrée,
                  avec leurs sources. Une valeur qu&apos;il propose sans la trouver dans les listes est écartée et
                  signalée. {quota} questions par jour pour l&apos;instant.
                </>
              ) : (
                <>
                  L&apos;assistant reposera sur un modèle de langage ouvert servi par ILaaS, l&apos;infrastructure
                  mutualisée de l&apos;enseignement supérieur et de la recherche. Aucune question ni donnée ne sera
                  envoyée à un service extérieur payant. Il traduira les questions en filtres, sans lire la base.
                </>
              )}
            </Info>
          </Group>
          <Badge color={disponible ? "charte" : "gray"} variant="outline">
            {disponible ? "Essai" : "Bientôt"}
          </Badge>
        </Group>

        {disponible ? (
          <form onSubmit={envoyer}>
            <Stack gap="xs">
              <Text size="sm">
                Posez votre question sur les données de la page {page} en langage courant&nbsp;: l&apos;assistant règle les
                filtres pour vous.
              </Text>
              <Textarea
                aria-label="Question à l'assistant"
                placeholder="ex. projets ANR coordonnés par le C2N depuis 2020"
                value={question}
                onChange={(e) => setQuestion(e.currentTarget.value)}
                maxLength={LONGUEUR_MAX}
                autosize
                minRows={2}
                maxRows={6}
                onKeyDown={(e) => {
                  if (e.key === "Enter" && !e.shiftKey) {
                    e.preventDefault();
                    e.currentTarget.form?.requestSubmit();
                  }
                }}
              />
              <Button type="submit" variant="default" loading={enCours} leftSection={<IconSparkles size={16} />}>
                Demander
              </Button>
            </Stack>
          </form>
        ) : (
          <>
            <Text size="sm">
              Bientôt, vous pourrez interroger les données de la page {page} en langage courant, par exemple
              «&nbsp;combien de projets ANR coordonnés par le C2N depuis 2020&nbsp;?&nbsp;».
            </Text>
            <Input placeholder="Posez votre question…" disabled aria-label="Question à l'assistant (bientôt)" />
          </>
        )}

        {erreur && (
          <Alert color="red" role="alert">
            {erreur}
          </Alert>
        )}
        {resultat && !erreur && (
          <Stack gap={6} role="status">
            <Text size="sm" fw={600} c="charte">
              {resultat.resume ?? "Vue filtrée ouverte."}
            </Text>
            {resultat.ignores.length > 0 && (
              <Text size="xs">
                {resultat.ignores.length > 1 ? "Des valeurs inconnues ont été écartées" : "Une valeur inconnue a été écartée"} :
                voir le détail.
              </Text>
            )}
            <Button variant="default" size="xs" onClick={ouvrirDetail} leftSection={<IconListDetails size={14} />}>
              Détail de la réponse
            </Button>
          </Stack>
        )}

        {resultat && (
          <Stack gap={4}>
            <Group justify="space-between" gap="xs" wrap="nowrap">
              <Text size="xs">Questions restantes aujourd&apos;hui</Text>
              <Text size="xs" fw={600} className={t.insecable}>
                {resultat.restantes} / {quota}
              </Text>
            </Group>
            <Progress
              value={Math.max(0, Math.min(100, (resultat.restantes / quota) * 100))}
              color="charte"
              size="sm"
              aria-label={`${resultat.restantes} questions restantes sur ${quota} aujourd'hui`}
            />
          </Stack>
        )}

        <Drawer
          opened={detail}
          onClose={fermerDetail}
          position="right"
          size="md"
          title={
            <Title order={2} size="h4" c="charte">
              Réponse de l&apos;assistant
            </Title>
          }
        >
          {resultat && (
            <Stack gap="sm">
              <div>
                <Text size="xs">Question</Text>
                <Text size="sm" fw={600}>
                  «&nbsp;{resultat.question}&nbsp;»
                </Text>
              </div>
              {resultat.resume && (
                <Text size="sm" fw={600} c="charte">
                  {resultat.resume}
                </Text>
              )}
              {resultat.explication && (
                <div>
                  <Text size="xs">Explication du modèle</Text>
                  <Text size="sm">{resultat.explication}</Text>
                </div>
              )}
              {resultat.ignores.length > 0 && (
                <Alert color="yellow">Écarté, valeur inconnue : {resultat.ignores.join(" ; ")}.</Alert>
              )}
              <Text size="sm">
                La vue filtrée est ouverte dans la page ; vérifiez les filtres dans le formulaire de recherche. Les chiffres
                affichés sont ceux de la base, pas ceux du modèle.
              </Text>
            </Stack>
          )}
        </Drawer>

        <Text size="xs">
          Le formulaire de recherche répond aux mêmes questions, et l&apos;adresse de la page garde vos filtres pour la
          partager.
        </Text>
      </Stack>
    </Paper>
  );
}
