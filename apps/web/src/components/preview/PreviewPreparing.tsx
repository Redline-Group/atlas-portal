import type { PreviewPhase } from "../../hooks/usePreviewBuild";
import { previewLabel } from "../../lib/previewLocal";
import { PreviewCentered } from "./PreviewCentered";

const PHASE_TEXT: Partial<Record<PreviewPhase, string>> = {
  resolving: "Resolving…",
  fetching: "Fetching the proposed atlas…",
  building: "Building preview…",
};

/** Shown while preview `id` builds. */
export function PreviewPreparing({ id, phase }: { id: string; phase: PreviewPhase }) {
  return (
    <PreviewCentered>
      <div className="text-lg" style={{ color: "var(--tan)" }}>
        Preparing preview Sky Atlas for {previewLabel(id)}…
      </div>
      <div className="text-sm" style={{ color: "var(--tan-3)" }}>
        {PHASE_TEXT[phase]}
      </div>
    </PreviewCentered>
  );
}
