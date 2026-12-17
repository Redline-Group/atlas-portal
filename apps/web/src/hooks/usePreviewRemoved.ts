import { useMemo } from "react";
import { usePreviewDiff, type PreviewDiff } from "../lib/previewDiff";
import { usePreviewView } from "../lib/previewView";
import { withRemovedDocs } from "../lib/previewRemoved";
import { treeHidden, treeShowsRemoved } from "../lib/previewTreeView";
import { pruneHidden } from "../lib/previewTreePrune";
import type { PreviewFilterId } from "../lib/previewFilters";
import type { AtlasBundle } from "../lib/docs";
import { flattenTree, type LoadedData } from "@/lib/atlasHelpers";

// The preview's removed documents, put back in place for the tree and the
// reader (previewRemoved.ts). In the tree view (Unchanged ticked), the
// documents its filters leave out are then pruned (previewTreeView.ts).
// Outside preview, or with nothing to add or hide, each returns what it was given.

function previewBundle(bundle: AtlasBundle, diff: PreviewDiff, merged: boolean, filters: readonly PreviewFilterId[]): AtlasBundle {
  if (!merged) return withRemovedDocs(bundle, diff.removedDocs);
  // Only the removed docs the view shows go in, so its default is the bundle itself.
  const hidden = treeHidden(diff, filters);
  const shown = diff.removedDocs?.filter((d) => !hidden.has(d.id));
  return pruneHidden(withRemovedDocs(bundle, shown), hidden);
}

export function useBundleWithRemoved(bundle: AtlasBundle | null): AtlasBundle | null {
  const diff = usePreviewDiff();
  const { merged, changeFilters } = usePreviewView();
  return useMemo(() => (bundle ? previewBundle(bundle, diff, merged, changeFilters) : null), [bundle, diff, merged, changeFilters]);
}

/** The reader's data with the removed documents in place. Until a preview's
 *  diff and the removed records it shows have loaded, the data does not count
 *  as complete: a link to a removed document would otherwise read "not found"
 *  for the moment before it arrives. */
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
