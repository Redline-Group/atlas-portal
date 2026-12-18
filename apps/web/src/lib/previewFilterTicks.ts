import type { PreviewDiff } from "./previewDiff";
import { PREVIEW_FILTER_GROUPS, PREVIEW_FILTER_IDS, PREVIEW_FILTERS, dropsUnchanged, filterPreviewDocs, type PreviewFilterId } from "./previewFilters";

// Which boxes the preview filter menu shows ticked, and what a click on one
// writes to the URL. An exhaustive group (the change kinds) covers every
// change between its filters, so "none ticked" and "all ticked" keep the same
// docs: the menu shows the first as the second, and the URL stores the second
// as the first, so "Changed only" stays one clean URL whichever way it is
// reached. Every other box is ticked exactly when it is stored. Unchanged
// (`wholeAtlas`) is never filled in or collapsed: a selection holding it is
// stored as ticked, and decides the view (previewTreeView.ts). Ticking a
// `dropsUnchanged` filter unticks it, once; it can be ticked back. Ticking a
// change kind unticks each refinement that would narrow it, so it shows whole.

const EXHAUSTIVE = PREVIEW_FILTER_GROUPS.filter((g) => g.exhaustive).map((g) => g.id as string);
const inGroup = (group: string) => PREVIEW_FILTERS.filter((f) => f.group === group);
const changeKinds = (group: string) => inGroup(group).filter((f) => !f.wholeAtlas);
const isRefinement = (id: PreviewFilterId) => !EXHAUSTIVE.includes(PREVIEW_FILTERS.find((f) => f.id === id)!.group);

/** Whether refinement `ref` on its own hides any document of change kind `kind`. */
function narrows(diff: PreviewDiff, ref: PreviewFilterId, kind: PreviewFilterId): boolean {
  const def = PREVIEW_FILTERS.find((f) => f.id === kind)!;
  if (def.wholeAtlas || !EXHAUSTIVE.includes(def.group)) return false;
  const kept = filterPreviewDocs(diff, [ref]);
  return [...(def.ids(diff) ?? [])].some((id) => !kept.has(id));
}

/** The boxes to show ticked for this selection. */
export function tickedFilters(selected: readonly PreviewFilterId[]): PreviewFilterId[] {
  const ticked = new Set(selected);
  for (const group of EXHAUSTIVE) {
    const members = inGroup(group);
    if (!members.some((f) => ticked.has(f.id))) for (const f of changeKinds(group)) ticked.add(f.id);
  }
  return PREVIEW_FILTER_IDS.filter((id) => ticked.has(id));
}

/** The selection to store after a box is ticked or unticked. */
export function toggleFilter(selected: readonly PreviewFilterId[], id: PreviewFilterId, on: boolean, diff: PreviewDiff): PreviewFilterId[] {
  const shown = tickedFilters(selected);
  const next = new Set(on ? [...shown, id] : shown.filter((f) => f !== id));
  if (on && dropsUnchanged(id)) for (const f of PREVIEW_FILTERS) if (f.wholeAtlas) next.delete(f.id);
  if (on) for (const f of [...next]) if (isRefinement(f) && narrows(diff, f, id)) next.delete(f);
  for (const group of EXHAUSTIVE) {
    if (inGroup(group).some((f) => f.wholeAtlas && next.has(f.id))) continue;
    const available = changeKinds(group).filter((f) => f.ids(diff) !== null);
    if (available.every((f) => next.has(f.id))) for (const f of inGroup(group)) next.delete(f.id);
  }
  return PREVIEW_FILTER_IDS.filter((f) => next.has(f));
}

/** A ticked box that is the last available one in an exhaustive group: it
 *  cannot be unticked, since an empty exhaustive group would show nothing. */
export function isLastTicked(id: PreviewFilterId, selected: readonly PreviewFilterId[], diff: PreviewDiff): boolean {
  const def = PREVIEW_FILTERS.find((f) => f.id === id);
  if (!def || !EXHAUSTIVE.includes(def.group)) return false;
  const ticked = tickedFilters(selected);
  const live = inGroup(def.group).filter((f) => f.ids(diff) !== null && ticked.includes(f.id));
  return live.length === 1 && live[0].id === id;
}
