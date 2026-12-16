// Rapport PowerPoint de la sélection (lib/export-pptx.ts)
import { presentation } from "@/lib/export-pptx";
import { exporterRapport } from "../rapport-route";

export const dynamic = "force-dynamic";
export const maxDuration = 60;

export function GET(req: Request) {
  // ?finances=non : rapport sans montants (D-42)
  const finances = new URL(req.url).searchParams.get("finances") !== "non";
  return exporterRapport(req, (r) => presentation(r, { finances }), "application/vnd.openxmlformats-officedocument.presentationml.presentation", "pptx");
}
