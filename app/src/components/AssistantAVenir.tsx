// Colonne de droite : emplacement de l'assistant conversationnel, prévu en V2 (D-28 : Open WebUI et modèle ouvert
// hébergé par la DSI, jalon M8). Aucun modèle n'est appelé depuis l'application.
import Info from "./Info";

export default function AssistantAVenir({ page }: { page: string }) {
  return (
    <aside className="assistant" aria-labelledby="assistant-titre">
      <h2 id="assistant-titre">
        Assistant{" "}
        <Info libelle="Contraintes de l'assistant">
          L&apos;assistant reposera sur un modèle de langage ouvert (Mistral ou Ministral, servi par Ollama) hébergé
          sur un serveur de l&apos;Université, à confirmer avec la DSI. Aucune question ni donnée ne sera envoyée à un
          service extérieur payant. Il interrogera la base en lecture seule et citera ses sources.
        </Info>
      </h2>
      <p className="badge next">Version 2</p>
      <p className="small">
        Bientôt, vous pourrez interroger les données de la page {page} en langage courant, par exemple
        «&nbsp;combien de projets ANR coordonnés par le C2N depuis 2020&nbsp;?&nbsp;».
      </p>
      <div className="assistant-champ" aria-hidden="true">
        <span>Posez votre question…</span>
      </div>
      <p className="muted small">
        En attendant, le formulaire de recherche répond aux mêmes questions, et l&apos;adresse de la page garde vos
        filtres pour la partager.
      </p>
    </aside>
  );
}
