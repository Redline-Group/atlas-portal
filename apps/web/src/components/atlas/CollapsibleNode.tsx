import { memo } from "react";
import { type FlatEntry } from "@/lib/atlasHelpers";
import { useAtlasActions } from "./AtlasActionsContext";
import { usePreviewFade, usePreviewKeptForShape } from "../../lib/previewFilter";
import { useDataSource } from "../../lib/dataSource";
import { NodeSelectBox } from "./NodeSelectBox";
import { NodeRowBar } from "./NodeRowBar";
import { useLocalEdit } from "../../lib/localEdits";
import { LocalEditor } from "./LocalEditor";
import { NodeBody } from "./NodeBody";
import { NodeFoot } from "./NodeFoot";
import { HiddenChildrenTab } from "./HiddenChildrenTab";
import { useRowActivation } from "./useRowActivation";
import { nodeRowAttrs } from "./nodeRowAttrs";
import { useRowColumns } from "./nodeRowLayout";
import type { RungDir, RungLevel } from "./subtreeState";

export interface CollapsibleNodeProps {
  entry: FlatEntry;
  isSelected: boolean;
  isExpanded: boolean;
  hasChildren?: boolean;
  isExiting?: boolean;
  /** Primitives, not a Rung object, so the memo holds. */
  rungLevel?: RungLevel;
  rungDir?: RungDir;
  gatedCount?: number;
  onExpandChildren?: (id: string) => void;
  idPrefix?: string;
  cradle?: "line" | "foot";
  cradleColor?: string;
  agentName?: string | null;
  /** A flat filtered view is active. A prop, not context, so switching views doesn't re-render every row. */
  inSelectedOnly?: boolean;
}

export const CollapsibleNode = memo(function CollapsibleNode(props: CollapsibleNodeProps) {
  const { entry, isSelected, isExpanded, hasChildren = false, rungLevel = 0, rungDir = 1 } = props;
  const { gatedCount = 0, onExpandChildren, idPrefix, agentName, inSelectedOnly = false } = props;
  const { node, depth, hasContent } = entry;
  const { navigate, pendulum } = useAtlasActions();
  const isPreview = !!useDataSource().preview;
  const columns = useRowColumns(node, depth, hasChildren && !!pendulum);
  const fade = usePreviewFade(node.id, 0.92, isSelected);
  // A document the filter hides but keeps for the ones under it shows only its number.
  const keptForShape = usePreviewKeptForShape(node.id);
  const edit = useLocalEdit(node.id);
  const showBody = !!edit || (isExpanded && !keptForShape);
  const activation = useRowActivation({ node, isSelected, isExpanded, hasContent });
  return (
    <article
      {...nodeRowAttrs(props, fade)}
      aria-label={`${node.doc_no} — ${node.title}`}
      aria-expanded={hasContent ? isExpanded : undefined}
      tabIndex={0}
      {...activation}
    >
      <NodeSelectBox nodeId={node.id} title={node.title} />
      <NodeRowBar
        entry={entry}
        columns={columns}
        rung={{ level: rungLevel, dir: rungDir }}
        flat={inSelectedOnly}
        inSplit={idPrefix === "junior"}
        isPreview={isPreview}
      />
      {/* The flat view ignores depth gating, so the tab would be a dead button. */}
      {gatedCount > 0 && onExpandChildren && !inSelectedOnly && (
        <HiddenChildrenTab nodeId={node.id} docNo={node.doc_no} count={gatedCount} onReveal={onExpandChildren} />
      )}
      {edit && <LocalEditor nodeId={node.id} edit={edit} columns={columns} />}
      {showBody && !edit && <NodeBody entry={entry} agentName={agentName} columns={columns} onNavigate={navigate} />}
      {showBody && <NodeFoot node={node} columns={columns} showMeta={isSelected} showCitedBy={hasContent} />}
    </article>
  );
});
