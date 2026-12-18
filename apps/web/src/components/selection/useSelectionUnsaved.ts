import { useSelection } from "../../lib/selection";
import { isSelectionUnsaved } from "../../lib/treeFilterView";
import { useCollectionBaseline } from "./useCollectionBaseline";

/** Whether the selection would be lost by opening another collection. For an
 *  owned collection it fetches the saved ids each time it mounts. */
export function useSelectionUnsaved(): boolean {
  const { ids, activeCollectionId, activeCollectionName } = useSelection();
  const baseline = useCollectionBaseline(activeCollectionName === null ? null : activeCollectionId);
  const baselineIds = baseline.status === "ready" ? baseline.ids : null;
  return isSelectionUnsaved({ ids, activeCollectionId, activeCollectionName, baselineIds });
}
