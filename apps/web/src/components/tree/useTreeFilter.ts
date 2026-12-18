import { useDataSource } from "../../lib/dataSource";
import { useSelection } from "../../lib/selection";
import { usePreviewView } from "../../lib/previewView";
import { usePreviewDiff } from "../../lib/previewDiff";
import { filterPreviewDocs } from "../../lib/previewFilters";
import { treeFilterLabel, treeFilterMode, type TreeFilterMode } from "../../lib/treeFilterView";

export interface TreeFilter {
  mode: TreeFilterMode;
  label: string;
  /** Docs the view keeps; null in the All view. */
  count: number | null;
}

export function useTreeFilter(): TreeFilter {
  const { preview } = useDataSource();
  const { ids, selectedOnly, activeCollectionName } = useSelection();
  const { merged, onlyChanged, changeFilters } = usePreviewView();
  const diff = usePreviewDiff();
  const state = { selectedOnly, collectionName: activeCollectionName, preview: preview ? { merged, onlyChanged, changeFilters } : null };
  const mode = treeFilterMode(state);
  const count = mode === "all" ? null : mode === "preview" ? (onlyChanged ? filterPreviewDocs(diff, changeFilters).size : null) : ids.size;
  return { mode, label: treeFilterLabel(state), count };
}
