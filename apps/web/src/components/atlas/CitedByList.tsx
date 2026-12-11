import { useMemo } from "react";
import type { AtlasNode, HitLabel } from "@/types";
import { atlasHref } from "@/lib/routes";
import type { EdgeResult } from "../../lib/graph";
import { computeLabels } from "../../lib/hitLabels";
import { AtlasLink } from "../AtlasLink";
import { HitLabelPill } from "../HitLabelPill";
import { SourceMark } from "../SourceMark";
import { Tooltip } from "../Tooltip";
import { PanelHeading } from "./PanelHeading";
import type { Nav } from "./panelSections";

interface CitedByListProps {
  citedBy: EdgeResult["inbound"];
  onNav: Nav;
  docs?: Record<string, AtlasNode>;
  docNoToId?: Map<string, string>;
}

// The agent a citer belongs to, else its scope — the same clue search's gutter shows.
function useHomeLabel(docs?: Record<string, AtlasNode>, docNoToId?: Map<string, string>) {
  return useMemo(() => {
    if (!docs || !docNoToId) return () => null;
    const byDocNo = { get: (no: string) => docs[docNoToId.get(no) ?? ""] };
    return (doc: AtlasNode | undefined): HitLabel | null =>
      (doc && computeLabels(doc, byDocNo).find((l) => l.kind !== "icd")) || null;
  }, [docs, docNoToId]);
}

// Documents that cite this one, by doc_no (a short id when the edge has none).
export function CitedByList({ citedBy, onNav, docs, docNoToId }: CitedByListProps) {
  const homeLabel = useHomeLabel(docs, docNoToId);
  return (
    <div className="mt-8">
      <PanelHeading mark={<SourceMark source="derived" bare hint="Found by our scan of each document's links; the Atlas does not list what cites it." />}>
        cited by · {citedBy.length}
      </PanelHeading>
      <ul className="space-y-1">
        {citedBy.map((e, i) => {
          const doc = docs?.[e.f];
          const label = homeLabel(doc);
          const link = (
            <AtlasLink
              to={atlasHref(e.f)}
              onOpen={() => onNav("cited_by", e.f)}
              className="min-w-0 break-all text-xs mono text-accent hover:underline"
            >
              {e.s?.[0] ?? e.f.slice(0, 8)}
            </AtlasLink>
          );
          return (
            <li key={i} className="flex items-center gap-2 px-2 py-1.5 rounded hover:bg-hover transition-colors">
              {label && <HitLabelPill label={label} className="mono shrink-0 max-w-[7.5rem] truncate" />}
              {doc ? <Tooltip content={doc.title}>{link}</Tooltip> : link}
            </li>
          );
        })}
      </ul>
    </div>
  );
}
