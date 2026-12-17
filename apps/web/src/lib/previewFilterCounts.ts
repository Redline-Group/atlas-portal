import type { PreviewDiff } from "./previewDiff";
import { PREVIEW_FILTER_GROUPS, PREVIEW_FILTERS, dropsUnchanged, filterPreviewDocs, type PreviewFilterId } from "./previewFilters";

// Change-kind counts under ticked refinements, plus per-refinement hover deltas
// (positive subtracts, negative adds). Unchanged loses its full count to any
// unticked refinement that drops it (previewFilterTicks.ts).

const KIND_GROUPS = new Set<string>(PREVIEW_FILTER_GROUPS.filter((g) => g.exhaustive).map((g) => g.id));
const KIND_FILTERS = PREVIEW_FILTERS.filter((f) => KIND_GROUPS.has(f.group));
export const REFINE_FILTERS = PREVIEW_FILTERS.filter((f) => !KIND_GROUPS.has(f.group));
const REFINE_IDS = new Set<PreviewFilterId>(REFINE_FILTERS.map((f) => f.id));

export interface KindCount {
  /** Docs of this kind the ticked refinements keep; null for an old bundle. */
  count: number | null;
  /** Per refinement: the count it would subtract if toggled (negative adds). */
  deltas: Partial<Record<PreviewFilterId, number>>;
}

function countIn(ids: ReadonlySet<string>, kept: ReadonlySet<string>): number {
  let n = 0;
  for (const id of ids) if (kept.has(id)) n++;
  return n;
}

export function kindCounts(diff: PreviewDiff, ticked: readonly PreviewFilterId[]): Map<PreviewFilterId, KindCount> {
  const refined = ticked.filter((id) => REFINE_IDS.has(id));
  const kept = filterPreviewDocs(diff, refined);
  // A refinement this bundle cannot answer cannot be ticked, so it moves nothing.
  const flipped = REFINE_FILTERS.filter((f) => f.ids(diff) !== null).map((f) => {
    const next = refined.includes(f.id) ? refined.filter((id) => id !== f.id) : [...refined, f.id];
    return [f.id, filterPreviewDocs(diff, next)] as const;
  });
  return new Map<PreviewFilterId, KindCount>(KIND_FILTERS.map((k) => {
    const ids = k.ids(diff);
    const deltas: KindCount["deltas"] = {};
    if (!ids) return [k.id, { count: null, deltas }];
    const count = k.wholeAtlas ? ids.size : countIn(ids, kept);
    for (const [id, next] of flipped) {
      const d = k.wholeAtlas
        ? ticked.includes(k.id) && dropsUnchanged(id) && !refined.includes(id) ? count : 0
        : count - countIn(ids, next);
      if (d) deltas[id] = d;
    }
    return [k.id, { count, deltas }];
  }));
}
