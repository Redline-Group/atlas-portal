import { useMemo } from "react";
import { useCurrentDocs } from "../../hooks/useCurrentDocs";
import { useAtlasFilterSet } from "../../lib/atlasFilter";
import type { RowCount } from "../../lib/previewFilterCounts";
import { useSelection } from "../../lib/selection";

/** The "Selected" row's "(visible) total": the selected ids this
 *  atlas has (every selected id while docs load), and how many of them the
 *  current view shows. */
export function useSelectionRowCount(): RowCount {
  const { ids } = useSelection();
  const docs = useCurrentDocs();
  const filterSet = useAtlasFilterSet();
  return useMemo(() => {
    const present = docs ? [...ids].filter((id) => id in docs) : [...ids];
    const visible = filterSet ? present.filter((id) => filterSet.has(id)).length : present.length;
    return { total: present.length, visible, deltas: {} };
  }, [ids, docs, filterSet]);
}
