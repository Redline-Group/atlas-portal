import type { PreviewDiff } from "./previewDiff";
import { changedIds } from "./previewChangeKind";
import { PREVIEW_FILTERS, filterPreviewDocs, type PreviewFilterId } from "./previewFilters";

// The preview's tree view: the Unchanged box ticked. The reader keeps the
// whole tree and hides the changed documents whose kind (or flag) is not
// ticked; one that still has a shown descendant stays as its parent
// (previewTreePrune.ts). Unchanged documents are always shown, since a flag or
// an exclusion only ever describes a change. In the URL it is
// `subset=merged`, with `change=` holding the ticked filters, or absent for
// Unchanged + New + Modified ("Atlas Post-Edit"). All four kinds and nothing
// else ticked is the plain All view, which stores no subset at all.

export type PreviewViewKind = "all" | "tree" | "changed";

const KIND_IDS = new Set(PREVIEW_FILTERS.filter((f) => f.group === "kind").map((f) => f.id));
const WHOLE_ATLAS = PREVIEW_FILTERS.filter((f) => f.wholeAtlas).map((f) => f.id);
export const TREE_DEFAULT: readonly PreviewFilterId[] = ["unchanged", "new", "edited"];
const ALL_KINDS: readonly PreviewFilterId[] = ["unchanged", "new", "edited", "removed"];

/** The tree view's ticked filters: the stored ones, or the default kinds when none is stored. */
export function treeSelection(stored: readonly PreviewFilterId[]): PreviewFilterId[] {
  return stored.some((id) => KIND_IDS.has(id)) ? [...stored] : [...TREE_DEFAULT, ...stored];
}

/** The boxes the menu starts from in each view, before the exhaustive fill. */
export function viewSelection(view: PreviewViewKind, stored: readonly PreviewFilterId[]): PreviewFilterId[] {
  if (view === "all") return [...ALL_KINDS];
  return view === "tree" ? treeSelection(stored) : [...stored];
}

const same = (a: readonly string[], b: readonly string[]) => a.length === b.length && a.every((id) => b.includes(id));

/** Where a new selection lands: the changed list without Unchanged; with it,
 *  the All view when every available kind and nothing else is ticked, else
 *  the tree view, which stores its default as no `change=` at all. */
export function viewFor(next: readonly PreviewFilterId[], diff: PreviewDiff): { subset: "changed" | "merged" | null; change: PreviewFilterId[] } {
  if (!next.some((id) => WHOLE_ATLAS.includes(id))) return { subset: "changed", change: [...next] };
  const available = PREVIEW_FILTERS.filter((f) => f.group === "kind" && f.ids(diff) !== null).map((f) => f.id);
  const kindsOnly = next.every((id) => KIND_IDS.has(id));
  if (kindsOnly && available.every((id) => next.includes(id))) return { subset: null, change: [] };
  if (same(next, TREE_DEFAULT)) return { subset: "merged", change: [] };
  return { subset: "merged", change: [...next] };
}

/** The changed documents the tree view hides: every change its ticked filters do not keep. */
export function treeHidden(diff: PreviewDiff, stored: readonly PreviewFilterId[]): Set<string> {
  const kept = filterPreviewDocs(diff, treeSelection(stored));
  return new Set([...changedIds(diff)].filter((id) => !kept.has(id)));
}

/** Whether the tree view shows any removed document, so it must wait for removed.json. */
export function treeShowsRemoved(diff: PreviewDiff, stored: readonly PreviewFilterId[]): boolean {
  const kept = filterPreviewDocs(diff, treeSelection(stored));
  return [...(diff.removed ?? [])].some((id) => kept.has(id));
}
