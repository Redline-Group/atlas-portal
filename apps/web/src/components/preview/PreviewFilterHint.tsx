import { REFINE_FILTERS, type FilterCounts } from "../../lib/previewFilterCounts";

const docs = (n: number) => `${n} document${n === 1 ? "" : "s"}`;

/** Says in words what the (−N) and (+N) beside the counts mean for the filter
 *  being pointed at; PreviewFilterCount.tsx's CSS picks which sentence shows.
 *  It sits last in the menu so a sentence that wraps moves no row, and
 *  w-0 min-w-full keeps it from widening the menu. */
export function PreviewFilterHint({ totals }: { totals: FilterCounts["totals"] }) {
  return (
    <p className="w-0 min-w-full mt-1 px-2 pt-1.5 pb-1 min-h-[calc(2lh+0.625rem)] text-[11.5px] text-tan-3" style={{ borderTop: "1px solid var(--border)" }}>
      <span data-filter-hint-default="">Point at a filter to see how the counts in brackets move.</span>
      {REFINE_FILTERS.map(({ id, label }) => {
        const n = totals.get(id) ?? 0;
        return (
          <span key={id} data-filter-hint={id}>
            {n > 0 ? `Ticking ${label} hides ${docs(n)}.` : n < 0 ? `Unticking ${label} brings back ${docs(-n)}.` : `${label} moves no count right now.`}
          </span>
        );
      })}
    </p>
  );
}
