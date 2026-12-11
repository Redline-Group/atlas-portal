import { useEffect, useSyncExternalStore } from "react";
import { citedBySnapshot, subscribeCitedBy, warmGraph } from "../lib/graph";
import { useDataSource } from "../lib/dataSource";

const NONE: readonly string[] = [];
const noSubscribe = () => () => {};
// Once per page: after a failed boot, a warm per mounting row would refetch
// relations.json for every row scrolled into view.
let warmed = false;

// The ids of the docs that cite `id`. Empty in preview: the graph worker holds
// main's relations, which would credit a preview doc with main's citers.
export function useCitedBy(id: string): readonly string[] {
  const { preview } = useDataSource();
  const index = useSyncExternalStore(preview ? noSubscribe : subscribeCitedBy, citedBySnapshot);
  useEffect(() => {
    if (preview || warmed || citedBySnapshot()) return;
    warmed = true;
    // A failed boot leaves the cards bare; the next graph caller respawns the worker.
    warmGraph().catch(() => {});
  }, [preview]);
  return (!preview && index?.[id]) || NONE;
}
