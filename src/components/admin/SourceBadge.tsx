import { Chip, type ChipTone } from "./Chip";

/** Etiqueta por fuente del lead (contacto, diagnóstico, IA, newsletter…). El texto siempre va escrito. */
const STYLES: Record<string, { label: string; tone: ChipTone }> = {
  contact: { label: "Contacto", tone: "info" },
  diagnostic: { label: "Diagnóstico", tone: "brand" },
  ai_advisor: { label: "Asesor IA", tone: "wait" },
  newsletter: { label: "Newsletter", tone: "ok" },
  tool: { label: "Herramienta", tone: "idle" },
};

/** Recursos descargables que entran como "tool" con un source_id propio. */
const RESOURCES: Record<string, string> = { "muestra-agencias": "Muestra agencias" };

export default function SourceBadge({ source, sourceId }: { source: string; sourceId?: string | null }) {
  if (source === "tool" && sourceId && RESOURCES[sourceId]) return <Chip tone="brand">{RESOURCES[sourceId]}</Chip>;
  const s = STYLES[source] ?? { label: source, tone: "idle" as ChipTone };
  return <Chip tone={s.tone}>{s.label}</Chip>;
}
