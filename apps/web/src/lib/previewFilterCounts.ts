import type { PreviewDiff } from "./previewDiff";
import { PREVIEW_FILTER_GROUPS, PREVIEW_FILTERS, filterPreviewDocs, type PreviewFilterId } from "./previewFilters";
import { tickedFilters, toggleFilter } from "./previewFilterTicks";
import { effectiveSelection } from "./previewTreeView";
import { PREVIEW_PRESETS } from "./previewPresets";

// Every menu row shows how many of its documents are visible now and how many
// it holds, plus per-refinement hover deltas: how the visible count moves if
// that refinement is toggled (positive takes away, negative brings back). A
// toggle is read through toggleFilter, so its side effects (a Changed Only
// Filters tick unticking Unchanged) count too.

const KIND_GROUPS = new Set<string>(PREVIEW_FILTER_GROUPS.filter((g) => g.exhaustive).map((g) => g.id));
export const REFINE_FILTERS = PREVIEW_FILTERS.filter((f) => !KIND_GROUPS.has(f.group));

export interface RowCount {
  /** Documents in the row's set; null for an old bundle or an unknown unchanged set. */
  total: number | null;
  visible: number | null;
  deltas: Partial<Record<PreviewFilterId, number>>;
}

export interface FilterCounts {
  /** Keyed by filter id, or by presetKey() for a preset. */
  rows: Map<string, RowCount>;
  /** Per refinement: the visible documents toggling it takes away (negative brings back). */
  totals: Map<PreviewFilterId, number>;
}

export const presetKey = (label: string) => `preset:${label}`;

/** The documents a selection shows: its changes, plus every unchanged one while Unchanged is ticked. */
export function visibleDocs(diff: PreviewDiff, selected: readonly PreviewFilterId[]): Set<string> {
  const kept = filterPreviewDocs(diff, selected);
  for (const f of PREVIEW_FILTERS) if (f.wholeAtlas && selected.includes(f.id)) for (const id of f.ids(diff) ?? []) kept.add(id);
  return kept;
}

function countIn(ids: ReadonlySet<string>, kept: ReadonlySet<string>): number {
  let n = 0;
  for (const id of ids) if (kept.has(id)) n++;
  return n;
}

type Flip = readonly [PreviewFilterId, Set<string>];

function rowCount(ids: ReadonlySet<string> | null, now: ReadonlySet<string>, flips: readonly Flip[]): RowCount {
  const deltas: RowCount["deltas"] = {};
  if (!ids) return { total: null, visible: null, deltas };
  const visible = countIn(ids, now);
  for (const [id, next] of flips) {
    const d = visible - countIn(ids, next);
    if (d) deltas[id] = d;
  }
  return { total: ids.size, visible, deltas };
}

/** Counts for every row of the menu under `selected`, the selection the menu shows. */
export function filterCounts(diff: PreviewDiff, selected: readonly PreviewFilterId[]): FilterCounts {
  const ticked = tickedFilters(selected);
  const now = visibleDocs(diff, selected);
  // A refinement this bundle cannot answer cannot be ticked, so it moves nothing.
  const flips: Flip[] = REFINE_FILTERS.filter((f) => f.ids(diff) !== null).map((f) => {
    const stored = toggleFilter(selected, f.id, !ticked.includes(f.id), diff);
    return [f.id, visibleDocs(diff, effectiveSelection(stored, diff))];
  });
  const rows = new Map<string, RowCount>();
  for (const f of PREVIEW_FILTERS) rows.set(f.id, rowCount(f.ids(diff), now, flips));
  for (const p of PREVIEW_PRESETS) rows.set(presetKey(p.label), rowCount(p.docs(diff), now, flips));
  return { rows, totals: new Map(flips.map(([id, next]) => [id, now.size - next.size])) };
}
