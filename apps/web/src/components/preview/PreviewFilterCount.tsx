import { REFINE_FILTERS, type RowCount } from "../../lib/previewFilterCounts";

// While a refinement row is hovered or keyboard-focused, each row shows how
// toggling it would move the row's visible count. The delta floats left of the
// counts, over the label's end, so it neither shifts the counts nor widens the menu: red (−N) for documents that would go, green (+N) for ones that would
// come back. CSS shows the spans, so hovering re-renders nothing.
const MENU = "[data-preview-filter-menu]";
// Hover wins over keyboard focus, so only one row's numbers show at a time.
const NOT_HOVERING = ":not(:has([data-refine]:hover))";
const DELTA_CSS = [
  "[data-filter-delta],[data-filter-hint]{display:none}",
  `${MENU}:has([data-refine]:hover,[data-refine] input:focus-visible) [data-filter-hint-default]{display:none}`,
  ...REFINE_FILTERS.map(({ id }) => {
    const row = `[data-refine="${id}"]`;
    const shown = `:is([data-filter-delta="${id}"],[data-filter-hint="${id}"]){display:inline}`;
    return `${MENU}:has(${row}:hover) ${shown}\n${MENU}:has(${row} input:focus-visible)${NOT_HOVERING} ${shown}`;
  }),
].join("\n");

/** The style rule behind the hover deltas; render it once inside the menu. */
export function PreviewFilterDeltaStyle() {
  return <style>{DELTA_CSS}</style>;
}

/** A row's "(visible) total", with a hidden signed delta per refinement that would move the visible count. */
export function PreviewFilterCount({ count }: { count?: RowCount }) {
  if (!count || count.total === null) return <span className="mono text-tan-3 shrink-0">–</span>;
  return (
    <span className="relative ml-4 mono text-tan-3 shrink-0 whitespace-nowrap" title={`${count.visible} of ${count.total} show now`}>
      {Object.entries(count.deltas).map(([id, d]) => (
        <span
          key={id}
          data-filter-delta={id}
          className="absolute right-full top-0 pl-1 pr-1"
          style={{ color: d > 0 ? "var(--error-text)" : "var(--preview-add)", background: "var(--surface)" }}
        >
          ({d > 0 ? `−${d}` : `+${-d}`})
        </span>
      ))}
      <span data-filter-shown="" className="mr-1">
        ({count.visible})
      </span>
      {count.total}
    </span>
  );
}
