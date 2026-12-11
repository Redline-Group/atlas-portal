import type { AtlasNode } from "@/types";
import { useCitedBy } from "../../hooks/useCitedBy";
import { NodeCitedBy } from "./NodeCitedBy";
import { NodeMeta } from "./NodeMeta";
import type { RowColumns } from "./nodeRowLayout";

export interface NodeFootProps {
  node: AtlasNode;
  columns: RowColumns;
  showMeta: boolean;
  showCitedBy: boolean;
}

// The card's bottom edge: the selected card's meta strip, pinned bottom-right on
// its own, or riding the cited-by row so the icons wrap around it.
export function NodeFoot({ node, columns, showMeta, showCitedBy }: NodeFootProps) {
  const citers = useCitedBy(showCitedBy ? node.id : "");
  const meta = showMeta && <div className="atlas-node-meta"><NodeMeta node={node} /></div>;
  if (!showCitedBy || citers.length === 0) return meta || null;
  return <NodeCitedBy nodeId={node.id} citers={citers} columns={columns}>{meta}</NodeCitedBy>;
}
