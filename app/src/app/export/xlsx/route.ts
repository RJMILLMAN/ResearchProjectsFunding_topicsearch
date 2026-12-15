// Classeur Excel de la sélection (lib/export-xlsx.ts) : un onglet par facette, plus Rapport, Méthodologie, Sources
import { classeur } from "@/lib/export-xlsx";
import { exporterRapport } from "../rapport-route";

export const dynamic = "force-dynamic";
export const maxDuration = 60;

export function GET(req: Request) {
  return exporterRapport(req, classeur, "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet", "xlsx");
}
