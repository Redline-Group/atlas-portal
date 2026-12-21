import type { PreviewFilterId } from "../../lib/previewFilters";
import { REFINE_FILTERS, type FilterCounts } from "../../lib/previewFilterCounts";
import { OLD_BUNDLE_TITLE } from "./PreviewFilterGroup";

const docs = (n: number) => `${n} document${n === 1 ? "" : "s"}`;

// A refinement that matches nothing or lacks data in an older bundle is
// disabled, or, if already ticked, keeps no change at all; the bare numbers
// explain none of these, so the sentence does.
function sentence(label: string, n: number, total: number | null, ticked: boolean): string {
  if (total === null) return `${OLD_BUNDLE_TITLE}.`;
  if (n < 0 && total === 0) return `${label} matches no document in this preview, so it hides every change. Unticking it brings back ${docs(-n)}.`;
  if (n < 0) return `Unticking ${label} brings back ${docs(-n)}.`;
  if (total === 0 && !ticked) return `${label} is disabled as no docs match.`;
  return n > 0 ? `Ticking ${label} hides ${docs(n)}.` : `${label} moves no count right now.`;
}

/** Says in words what the (−N) and (+N) beside the counts mean for the filter
 *  being pointed at; PreviewFilterCount.tsx's CSS picks which sentence shows.
 *  It sits last in the preview sections and holds two lines, so a sentence
 *  that wraps moves no row; w-0 min-w-full keeps it from widening the menu. */
export function PreviewFilterHint({ counts, selected }: { counts: FilterCounts; selected: readonly PreviewFilterId[] }) {
  return (
    <p className="w-0 min-w-full mt-1 px-2 pt-1.5 pb-1 min-h-[calc(2lh+0.625rem)] text-[11.5px] text-tan-3" style={{ borderTop: "1px solid var(--border)" }}>
      <span data-filter-hint-default="">Point at a filter to see how the counts in brackets move.</span>
      {REFINE_FILTERS.map(({ id, label }) => {
        const total = counts.rows.get(id)?.total ?? null;
        return (
          <span key={id} data-filter-hint={id}>
            {sentence(label, counts.totals.get(id) ?? 0, total, selected.includes(id))}
          </span>
        );
      })}
    </p>
  );
}
