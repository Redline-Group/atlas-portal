import { useMemo } from "react";
import { usePreviewDiff } from "../lib/previewDiff";
import { usePreviewView } from "../lib/previewView";
import { withRemovedDocs } from "../lib/previewRemoved";
import { treeHidden, treeShowsRemoved } from "../lib/previewTreeView";
import { pruneHidden, shownRemoved } from "../lib/previewTreePrune";
import type { AtlasBundle } from "../lib/docs";
import { flattenTree, type LoadedData } from "@/lib/atlasHelpers";

// Puts removed documents back in place for the tree and reader (previewRemoved.ts),
// then prunes unticked changes in the tree view (previewTreeView.ts).

export function useBundleWithRemoved(bundle: AtlasBundle | null): AtlasBundle | null {
  const diff = usePreviewDiff();
  const { merged, changeFilters } = usePreviewView();
  return useMemo(() => {
    if (!bundle) return null;
    if (!merged) return withRemovedDocs(bundle, diff.removedDocs);
    // Only the removed docs the view shows go in, so its default is the bundle itself.
    const hidden = treeHidden(diff, changeFilters);
    return pruneHidden(withRemovedDocs(bundle, shownRemoved(diff.removedDocs, hidden)), hidden);
  }, [bundle, diff, merged, changeFilters]);
}

/** Reader data with removed documents in place; stays incomplete while a
 *  preview's diff or shown removed records are still loading so links do not
 *  flash "not found". */
export function useDataWithRemoved(data: LoadedData | null): LoadedData | null {
  const diff = usePreviewDiff();
  const { merged, changeFilters } = usePreviewView();
  const showsRemoved = merged ? treeShowsRemoved(diff, changeFilters) : !!diff.removed?.size;
  const waiting = !!diff.pending || (showsRemoved && !diff.removedDocs);
  const atlas = useBundleWithRemoved(data?.atlas ?? null);
  return useMemo(() => {
    if (!data || !atlas) return data;
    if (waiting) return data.complete ? { ...data, complete: false } : data;
    return atlas === data.atlas ? data : { ...data, atlas, flatNodes: flattenTree(atlas.byParent) };
  }, [data, atlas, waiting]);
}
