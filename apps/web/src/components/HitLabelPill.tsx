import type { HitLabel } from "@/types";

// AGENT / ICD get a colored kind tag; a bare scope label carries no prefix.
const LABEL_TAG: Record<HitLabel["kind"], string | null> = {
  scope: null,
  agent: "AGENT",
  icd: "ICD",
};
// One chip shape for all pills (differentiated by accent color, so they read as
// a set): a faint accent-tinted dark fill, an accent border, an accent-colored
// kind tag, and a name. Deliberately quieter than the results themselves.
// Distinct hues per kind — agent warm (--entity-agent), ICD cool
// (--entity-instance, since an ICD defines an instance), scope neutral tan — so
// scope and ICD don't blur together. Only the agent name is bright; scope/ICD
// names sit at --tan-2, dimmer than the adjacent result title.
const LABEL_ACCENT: Record<HitLabel["kind"], string> = {
  scope: "var(--tan-3)",
  icd: "var(--entity-instance)",
  agent: "var(--entity-agent)",
};
const LABEL_NAME: Record<HitLabel["kind"], string> = {
  scope: "var(--tan-2)",
  icd: "var(--tan-2)",
  agent: "var(--tan)",
};

// Hover title: the ICD tag is expanded to its full name so the tooltip adds
// information instead of repeating the pill's own "ICD NAME" text verbatim.
function labelTitle(label: HitLabel): string {
  if (label.kind === "icd") return `Instance Configuration Document for ${label.text}`;
  const tag = LABEL_TAG[label.kind];
  return tag ? `${tag}: ${label.text}` : label.text;
}

export function HitLabelPill({ label, className = "" }: { label: HitLabel; className?: string }) {
  const accent = LABEL_ACCENT[label.kind];
  const tag = LABEL_TAG[label.kind];
  return (
    <span
      className={`text-[10px] leading-tight px-1.5 py-0.5 rounded ${className}`}
      style={{
        color: LABEL_NAME[label.kind],
        background: `color-mix(in srgb, ${accent} 15%, transparent)`,
        border: `1px dotted color-mix(in srgb, ${accent} 55%, transparent)`,
      }}
      title={labelTitle(label)}
    >
      {tag && <span className="mr-1" style={{ color: accent }}>{tag}</span>}
      {label.text}
    </span>
  );
}
