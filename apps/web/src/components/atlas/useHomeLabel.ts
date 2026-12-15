import { useMemo } from "react";
import type { AtlasNode, HitLabel } from "@/types";
import { computeLabels } from "../../lib/hitLabels";

// The agent a doc belongs to, else its scope — the same clue search's gutter shows.
export function useHomeLabel(docs?: Record<string, AtlasNode>, docNoToId?: Map<string, string>) {
  return useMemo(() => {
    if (!docs || !docNoToId) return () => null;
    const byDocNo = { get: (no: string) => docs[docNoToId.get(no) ?? ""] };
    return (doc: AtlasNode | undefined): HitLabel | null =>
      (doc && computeLabels(doc, byDocNo).find((l) => l.kind !== "icd")) || null;
  }, [docs, docNoToId]);
}
