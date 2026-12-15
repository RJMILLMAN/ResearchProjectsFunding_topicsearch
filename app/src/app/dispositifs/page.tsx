import type { Metadata } from "next";
import Explorer from "./Explorer";
import { programmes } from "@/lib/data";

export const metadata: Metadata = { title: "Dispositifs" };

export default function Dispositifs() {
  return (
    <>
      <h1>Dispositifs de financement</h1>
      <p className="lead">
        Appels et programmes recensés dans les fichiers sources, avec le nombre de projets financés tous
        établissements confondus. Les effectifs propres au périmètre viendront avec le chargement des projets.
      </p>
      <Explorer programmes={programmes} />
      <p className="muted small">
        Codes et libellés tels que publiés par les sources&nbsp;: l&apos;ANR ne publie pas de libellé pour ses codes
        d&apos;appel, la colonne des libellés n&apos;apparaît donc pas pour l&apos;ANR. Les écritures qui ne diffèrent que par la casse (LabCom, LABCOM) sont réunies. Pour Horizon
        Europe, les années sont celles du début des projets.
      </p>
    </>
  );
}
