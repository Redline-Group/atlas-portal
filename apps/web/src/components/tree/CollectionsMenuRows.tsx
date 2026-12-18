import type { ComponentProps } from "react";
import { SELECTED_LABEL } from "../../lib/treeFilterView";
import type { RecentCollection } from "../../lib/recentCollections";
import { FILTER_ROW_CLASS } from "../preview/PreviewFilterGroup";
import { PreviewFilterCount } from "../preview/PreviewFilterCount";
import { useClearSelection } from "../selection/useClearSelection";
import { TreeBarClearButton } from "./TreeBarClearButton";
import { useSelectionRowCount } from "./useSelectionRowCount";

// The rows share one radio name, so the Collections section is one radio group.
// Each row clears the floated legend; beside it, a row is pushed out of the menu.
const RADIO_NAME = "tree-collections";
type RadioProps = Omit<ComponentProps<"input">, "type" | "name" | "children">;

/** "Selected (visible) total", with its own × that empties the selection. */
export function CurrentSelectionRow({ hasSelection, ...props }: RadioProps & { hasSelection: boolean }) {
  const clearSelection = useClearSelection();
  const count = useSelectionRowCount();
  return (
    <div className="flex items-center w-full clear-both rounded" data-current-selection-row="">
      <label className={`${FILTER_ROW_CLASS} flex-1 min-w-0 ${props.disabled ? "opacity-40" : "cursor-pointer"}`} title="Show only the documents you have selected">
        <input type="radio" name={RADIO_NAME} className="shrink-0 accent-accent" {...props} />
        <span className="flex-1 truncate">{SELECTED_LABEL}</span>
        <PreviewFilterCount count={count} />
      </label>
      {hasSelection && <TreeBarClearButton label="Clear selection" onClick={clearSelection} />}
    </div>
  );
}

/** A collection opened recently in this browser; picking it reopens it. */
export function RecentCollectionRow({ recent, ...props }: RadioProps & { recent: RecentCollection }) {
  return (
    <label className={`${FILTER_ROW_CLASS} clear-both cursor-pointer`} title={`Open “${recent.name}”`}>
      <input type="radio" name={RADIO_NAME} className="shrink-0 accent-accent" {...props} />
      <span className="flex-1 truncate">{recent.name}</span>
    </label>
  );
}
