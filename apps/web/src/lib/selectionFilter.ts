import { useMemo } from "react";
import { useSelection } from "./selection";

// The set of doc ids to show when "selected only" is on. Returns null when
// filtering is off (toggle off, or nothing selected and no collection open) —
// meaning "show everything". An open collection this atlas holds none of shows nothing.
export function useSelectionSet(): Set<string> | null {
  const { selectedOnly, ids, activeCollectionName } = useSelection();
  return useMemo(() => {
    if (!selectedOnly) return null;
    if (ids.size === 0 && activeCollectionName === null) return null;
    return ids;
  }, [selectedOnly, ids, activeCollectionName]);
}
