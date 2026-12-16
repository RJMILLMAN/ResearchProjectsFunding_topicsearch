// Colonne de droite : emplacement de l'assistant conversationnel, prévu en V2 (D-28 : Open WebUI et modèle ouvert
// hébergé par la DSI, jalon M8). Aucun modèle n'est appelé depuis l'application.
import { Badge, Group, Input, Paper, Stack, Text, Title } from "@mantine/core";
import Info from "./Info/Info";

export default function AssistantAVenir({ page }: { page: string }) {
  return (
    <Paper component="aside" withBorder p="md" aria-labelledby="assistant-titre">
      <Stack gap="sm">
        <Group gap={4} justify="space-between" wrap="nowrap">
          <Group gap={4} wrap="nowrap">
            <Title order={2} size="h5" id="assistant-titre">
              Assistant
            </Title>
            <Info libelle="Contraintes de l'assistant">
              L&apos;assistant reposera sur un modèle de langage ouvert (Mistral ou Ministral, servi par Ollama) hébergé
              sur un serveur de l&apos;Université, à confirmer avec la DSI. Aucune question ni donnée ne sera envoyée à un service extérieur payant. Il interrogera la base en
              lecture seule et citera ses sources.
            </Info>
          </Group>
          <Badge color="gray" variant="outline">
            Version 2
          </Badge>
        </Group>
        <Text size="sm">
          Bientôt, vous pourrez interroger les données de la page {page} en langage courant, par exemple
          «&nbsp;combien de projets ANR coordonnés par le C2N depuis 2020&nbsp;?&nbsp;».
        </Text>
        <Input placeholder="Posez votre question…" disabled aria-label="Question à l'assistant (bientôt)" />
        <Text size="xs">
          En attendant, le formulaire de recherche répond aux mêmes questions, et l&apos;adresse de la page garde vos
          filtres pour la partager.
        </Text>
      </Stack>
    </Paper>
  );
}
