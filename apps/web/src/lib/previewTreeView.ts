import type { PreviewDiff } from "./previewDiff";
import { changedIds } from "./previewChangeKind";
import {
  PREVIEW_FILTERS,
  describeFilters,
  filterPreviewDocs,
  sameFilters,
  type PreviewFilterId,
  type PreviewFilterPreset,
} from "./previewFilters";

// Tree view (`subset=merged`, Unchanged ticked): keeps the whole tree and hides
// unticked changes (previewTreePrune.ts). Unchanged docs always show, since a
// flag or exclusion only describes a change. `change=` is omitted for the
// default three kinds ("Atlas Post-Edit"); all four kinds alone is All (`subset=null`).

export const ATLAS_POST_EDIT: PreviewFilterPreset = {
  label: "Atlas Post-Edit",
  description: "Every document as it reads once this edit lands, without the ones it removes",
  filters: [],
};

const ALL_KINDS = PREVIEW_FILTERS.filter((f) => f.group === "kind").map((f) => f.id);
const KIND_IDS = new Set<PreviewFilterId>(ALL_KINDS);
const WHOLE_ATLAS = PREVIEW_FILTERS.filter((f) => f.wholeAtlas).map((f) => f.id);
const TREE_DEFAULT: readonly PreviewFilterId[] = ["unchanged", "new", "edited"];

const treeSelection = (stored: readonly PreviewFilterId[]): PreviewFilterId[] =>
  stored.some((id) => KIND_IDS.has(id)) ? [...stored] : [...TREE_DEFAULT, ...stored];

export function viewSelection(view: "all" | "tree" | "changed", stored: readonly PreviewFilterId[]): PreviewFilterId[] {
  if (view === "all") return [...ALL_KINDS];
  return view === "tree" ? treeSelection(stored) : [...stored];
}

/** Where a selection lands: the flat list without Unchanged; with it, All when
 *  every available kind and nothing else is ticked, else the tree view. */
export function viewFor(next: readonly PreviewFilterId[], diff: PreviewDiff): { subset: "changed" | "merged" | null; change: PreviewFilterId[] } {
  if (!next.some((id) => WHOLE_ATLAS.includes(id))) return { subset: "changed", change: [...next] };
  const available = PREVIEW_FILTERS.filter((f) => f.group === "kind" && f.ids(diff) !== null).map((f) => f.id);
  if (next.every((id) => KIND_IDS.has(id)) && available.every((id) => next.includes(id))) return { subset: null, change: [] };
  return { subset: "merged", change: sameFilters(next, TREE_DEFAULT) ? [] : [...next] };
}

/** The selection the menu shows for a stored one, once it has gone through the URL. */
export function effectiveSelection(stored: readonly PreviewFilterId[], diff: PreviewDiff): PreviewFilterId[] {
  const { subset, change } = viewFor(stored, diff);
  return viewSelection(subset === null ? "all" : subset === "merged" ? "tree" : "changed", change);
}

/** The changes the tree view hides. Cached per diff and selection, since every
 *  tree row and reader node asks whether it is one (previewFilter.ts). */
export function treeHidden(diff: PreviewDiff, stored: readonly PreviewFilterId[]): Set<string> {
  const key = stored.join();
  const hit = hiddenCache.get(diff);
  if (hit?.key === key) return hit.hidden;
  const kept = filterPreviewDocs(diff, treeSelection(stored));
  const hidden = new Set([...changedIds(diff)].filter((id) => !kept.has(id)));
  hiddenCache.set(diff, { key, hidden });
  return hidden;
}

const hiddenCache = new WeakMap<PreviewDiff, { key: string; hidden: Set<string> }>();

/** Whether the tree view shows any removed document, so it must wait for removed.json. */
export function treeShowsRemoved(diff: PreviewDiff, stored: readonly PreviewFilterId[]): boolean {
  const kept = filterPreviewDocs(diff, treeSelection(stored));
  return [...(diff.removed ?? [])].some((id) => kept.has(id));
}

const short = (ids: readonly PreviewFilterId[]) =>
  PREVIEW_FILTERS.filter((f) => ids.includes(f.id)).map((f) => f.short ?? f.label);

export function filterButtonLabel(merged: boolean, onlyChanged: boolean, selected: readonly PreviewFilterId[]): string {
  if (!merged) return onlyChanged ? describeFilters(selected) : "All";
  const sel = treeSelection(selected);
  const kinds = ALL_KINDS.filter((id) => sel.includes(id));
  const rest = sel.filter((id) => !KIND_IDS.has(id));
  const head = sameFilters(kinds, TREE_DEFAULT) ? ATLAS_POST_EDIT.label : kinds.length === ALL_KINDS.length ? "All" : short(kinds).join(" · ");
  return [head, ...short(rest)].join(" · ");
}
