import type { PreviewDiff } from "./previewDiff";
import { PREVIEW_FILTER_GROUPS, PREVIEW_FILTERS, dropsUnchanged, filterPreviewDocs, type PreviewFilterId } from "./previewFilters";

// The change-kind rows count what they show under the ticked refinements (the
// non-exhaustive groups), and each refinement carries how many docs it would
// take from, or give back to, each kind row when toggled. The menu shows that
// difference beside the counts while the refinement row is hovered. Unchanged
// loses its whole count to a refinement that unticks it (previewFilterTicks.ts).

const KIND_GROUPS = new Set<string>(PREVIEW_FILTER_GROUPS.filter((g) => g.exhaustive).map((g) => g.id));
export const KIND_FILTERS = PREVIEW_FILTERS.filter((f) => KIND_GROUPS.has(f.group));
export const REFINE_FILTERS = PREVIEW_FILTERS.filter((f) => !KIND_GROUPS.has(f.group));
const REFINE_IDS = new Set<PreviewFilterId>(REFINE_FILTERS.map((f) => f.id));

export interface KindCount {
  /** Docs of this kind the ticked refinements keep; null for an old bundle. */
  count: number | null;
  /** Per refinement: the count it would subtract if toggled (negative adds). */
  deltas: Partial<Record<PreviewFilterId, number>>;
}

function kindCount(ids: ReadonlySet<string> | null, wholeAtlas: boolean, kept: ReadonlySet<string>): number | null {
  if (!ids) return null;
  if (wholeAtlas) return ids.size;
  let n = 0;
  for (const id of ids) if (kept.has(id)) n++;
  return n;
}

/** The untick-Unchanged refinements not yet ticked: ticking one unticks it. */
const dropping = (flipped: readonly (readonly [PreviewFilterId, unknown])[], refined: readonly PreviewFilterId[]) =>
  flipped.map(([id]) => id).filter((id) => dropsUnchanged(id) && !refined.includes(id));

/** Each kind row's count and refinement deltas for this ticked selection. */
export function kindCounts(diff: PreviewDiff, ticked: readonly PreviewFilterId[]): Map<PreviewFilterId, KindCount> {
  const refined = ticked.filter((id) => REFINE_IDS.has(id));
  const kept = filterPreviewDocs(diff, refined);
  // A refinement this bundle cannot answer cannot be ticked, so it moves nothing.
  const flipped = REFINE_FILTERS.filter((f) => f.ids(diff) !== null).map((f) => {
    const next = refined.includes(f.id) ? refined.filter((id) => id !== f.id) : [...refined, f.id];
    return [f.id, filterPreviewDocs(diff, next)] as const;
  });
  const out = new Map<PreviewFilterId, KindCount>();
  for (const k of KIND_FILTERS) {
    const ids = k.ids(diff);
    const count = kindCount(ids, !!k.wholeAtlas, kept);
    const deltas: KindCount["deltas"] = {};
    for (const [id, next] of flipped) {
      const d = count === null ? 0 : count - (kindCount(ids, !!k.wholeAtlas, next) ?? 0);
      if (d) deltas[id] = d;
    }
    if (k.wholeAtlas && count && ticked.includes(k.id)) for (const id of dropping(flipped, refined)) deltas[id] = count;
    out.set(k.id, { count, deltas });
  }
  return out;
}
