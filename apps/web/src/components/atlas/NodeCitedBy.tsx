import { useMemo, type ReactNode } from "react";
import type { AtlasNode } from "@/types";
import { track } from "../../lib/analytics";
import { DocLink } from "../DocLink";
import { Tooltip } from "../Tooltip";
import { useAtlasActions } from "./AtlasActionsContext";
import { CitedByIcon } from "./NodeMetaIcons";
import { bodyGutter, type RowColumns } from "./nodeRowLayout";
import { useHomeLabel } from "./useHomeLabel";

function citedByLabel(citer: AtlasNode | undefined, home: string | undefined): string {
  if (!citer) return "Cited By";
  return `Cited By • ${citer.doc_no} • ${citer.title}${home ? ` • (${home})` : ""}`;
}

function CitedByLink({ nodeId, citerId, label, onNavigate }: { nodeId: string; citerId: string; label: string; onNavigate: (id: string) => void }) {
  const open = () => {
    track("reader_cited_by_nav", { node_id: nodeId, target: citerId });
    onNavigate(citerId);
  };
  return (
    <li>
      <Tooltip content={label}>
        <DocLink docId={citerId} onOpen={open} aria-label={label} className="atlas-cited-by-link">
          <CitedByIcon />
        </DocLink>
      </Tooltip>
    </li>
  );
}

export interface NodeCitedByProps {
  nodeId: string;
  citers: readonly string[];
  columns: RowColumns;
  /** The selected card's meta strip, sharing the last line so the icons wrap around it. */
  children?: ReactNode;
}

// One icon per doc that cites this one, along the card's bottom edge under the body text.
export function NodeCitedBy({ nodeId, citers, columns, children }: NodeCitedByProps) {
  const { navigate, docs, docNoToId } = useAtlasActions();
  const homeLabel = useHomeLabel(docs, docNoToId);
  const labels = useMemo(
    () => citers.map((id) => citedByLabel(docs?.[id], homeLabel(docs?.[id])?.text)),
    [citers, docs, homeLabel],
  );
  const noun = citers.length === 1 ? "document" : "documents";
  return (
    <div className="atlas-cited-by">
      {/* The list indents to the body text; the meta keeps the full width to wrap into. */}
      <ul className="atlas-cited-by-list" style={{ marginLeft: bodyGutter(columns).width }} aria-label={`Cited by ${citers.length} ${noun}`}>
        {citers.map((id, i) => <CitedByLink key={id} nodeId={nodeId} citerId={id} label={labels[i]} onNavigate={navigate} />)}
      </ul>
      {children}
    </div>
  );
}
