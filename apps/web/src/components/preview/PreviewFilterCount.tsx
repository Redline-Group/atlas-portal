import { REFINE_FILTERS, type KindCount } from "../../lib/previewFilterCounts";

// While a refinement row is hovered or keyboard-focused, each change-kind row
// shows what toggling it would change, left of the count so the counts stay
// aligned. CSS shows the spans, so hovering re-renders nothing.
const DELTA_CSS = [
  "[data-filter-delta]{display:none}",
  ...REFINE_FILTERS.map(({ id }) => {
    const row = `[data-refine="${id}"]`;
    // :has() may not nest, so keyboard focus uses :focus-within.
    return `[data-preview-filter-menu]:has(${row}:hover,${row}:focus-within) [data-filter-delta="${id}"]{display:inline}`;
  }),
].join("\n");

/** The style rule behind the hover deltas; render it once inside the menu. */
export function PreviewFilterDeltaStyle() {
  return <style>{DELTA_CSS}</style>;
}

/** A filter row's count, with a hidden delta per refinement that would move it. */
export function PreviewFilterCount({ count, deltas = {} }: { count: number | null; deltas?: KindCount["deltas"] }) {
  return (
    <span className="mono text-tan-3 shrink-0">
      {Object.entries(deltas).map(([id, d]) => (
        <span key={id} data-filter-delta={id} className="text-accent mr-1">
          ({d > 0 ? `−${d}` : `+${-d}`})
        </span>
      ))}
      {count ?? "–"}
    </span>
  );
}
