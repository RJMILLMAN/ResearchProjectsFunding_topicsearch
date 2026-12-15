// Rapport PowerPoint de la sélection (lib/export-pptx.ts)
import { presentation } from "@/lib/export-pptx";
import { exporterRapport } from "../rapport-route";

export const dynamic = "force-dynamic";
export const maxDuration = 60;

export function GET(req: Request) {
  return exporterRapport(req, (r) => presentation(r), "application/vnd.openxmlformats-officedocument.presentationml.presentation", "pptx");
}
