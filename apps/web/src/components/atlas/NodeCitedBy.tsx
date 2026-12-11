import type { ReactNode } from "react";
import type { AtlasNode } from "@/types";
import { atlasHref } from "@/lib/routes";
import { track } from "../../lib/analytics";
import { AtlasLink } from "../AtlasLink";
import { Tooltip } from "../Tooltip";
import { useAtlasActions } from "./AtlasActionsContext";
import { bodyGutter, type RowColumns } from "./nodeRowLayout";
import { useHomeLabel } from "./useHomeLabel";

function CitedByIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <circle cx="12" cy="12" r="10" />
      <path d="M15.5 8.5 8.5 15.5M8.5 10v5.5H14" />
    </svg>
  );
}

function citedByLabel(citer: AtlasNode | undefined, home: string | undefined): string {
  if (!citer) return "Cited By";
  return `Cited By • ${citer.doc_no} • ${citer.title}${home ? ` • (${home})` : ""}`;
}

function CitedByLink({ nodeId, citerId, homeLabel }: { nodeId: string; citerId: string; homeLabel: ReturnType<typeof useHomeLabel> }) {
  const { navigate, docs } = useAtlasActions();
  const citer = docs?.[citerId];
  const label = citedByLabel(citer, homeLabel(citer)?.text);
  const open = () => {
    track("reader_cited_by_nav", { node_id: nodeId, target: citerId });
    navigate(citerId);
  };
  return (
    <li>
      <Tooltip content={label}>
        <AtlasLink to={atlasHref(citerId)} onOpen={open} aria-label={label} className="atlas-cited-by-link">
          <CitedByIcon />
        </AtlasLink>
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
  const { docs, docNoToId } = useAtlasActions();
  const homeLabel = useHomeLabel(docs, docNoToId);
  const noun = citers.length === 1 ? "document" : "documents";
  return (
    <div className="atlas-cited-by">
      {/* The list indents to the body text; the meta keeps the full width to wrap into. */}
      <ul className="atlas-cited-by-list" style={{ marginLeft: bodyGutter(columns).width }} aria-label={`Cited by ${citers.length} ${noun}`}>
        {citers.map((id) => <CitedByLink key={id} nodeId={nodeId} citerId={id} homeLabel={homeLabel} />)}
      </ul>
      {children}
    </div>
  );
}
