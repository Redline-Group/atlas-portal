import type { PreviewDiff } from "../../lib/previewDiff";
import { PREVIEW_FILTERS, PREVIEW_FILTER_GROUPS, type PreviewFilterDef, type PreviewFilterId } from "../../lib/previewFilters";
import { isLastTicked, tickedFilters } from "../../lib/previewFilterTicks";
import type { FilterCounts, RowCount } from "../../lib/previewFilterCounts";
import { PreviewFilterCount } from "./PreviewFilterCount";

export const FILTER_HEADING_CLASS = "px-2 pt-1.5 pb-0.5 text-[10.5px] uppercase tracking-wider text-tan-3";
export const FILTER_ROW_CLASS =
  "w-full flex items-center gap-2 px-2 py-1 rounded text-left hover:bg-hover disabled:opacity-40 disabled:hover:bg-transparent";
export const OLD_BUNDLE_TITLE = "This preview was built before this filter existed";
export const EMPTY_TITLE = "Disabled as no docs match.";

interface GroupProps {
  group: (typeof PREVIEW_FILTER_GROUPS)[number];
  diff: PreviewDiff;
  /** The stored selection; which boxes show ticked derives from it. */
  selected: readonly PreviewFilterId[];
  counts: FilterCounts["rows"];
  onToggle: (id: PreviewFilterId, on: boolean) => void;
}

/** One filter group in the preview filter menu: a checkbox per filter. */
export function PreviewFilterGroup({ group, diff, selected, counts, onToggle }: GroupProps) {
  const ticked = tickedFilters(selected);
  return (
    <fieldset className="mt-1 pt-1" style={{ borderTop: "1px solid var(--border)" }}>
      <legend className={`${FILTER_HEADING_CLASS} float-left w-full`}>{group.label}</legend>
      {PREVIEW_FILTERS.filter((f) => f.group === group.id).map((f) => (
        <FilterRow
          key={f.id}
          filter={f}
          ids={f.ids(diff)}
          counted={counts.get(f.id)}
          refines={!group.exhaustive}
          checked={ticked.includes(f.id)}
          locked={isLastTicked(f.id, selected, diff)}
          onToggle={onToggle}
        />
      ))}
    </fieldset>
  );
}

interface RowProps {
  filter: PreviewFilterDef;
  ids: ReadonlySet<string> | null;
  counted?: RowCount;
  /** Marks the row for the hover-delta CSS (PreviewFilterCount.tsx). */
  refines: boolean;
  checked: boolean;
  /** The last ticked box of an exhaustive group, which cannot be unticked. */
  locked: boolean;
  onToggle: (id: PreviewFilterId, on: boolean) => void;
}

// A filter that matches nothing stays listed (greyed) so the menu keeps its
// shape from one preview to the next. A kind stays clickable so one unticked at
// zero can be ticked back; a refinement can only be unticked, since ticking one
// that matches nothing would hide every change.
function FilterRow({ filter, ids, counted, refines, checked, locked, onToggle }: RowProps) {
  const empty = refines && !checked && ids?.size === 0;
  const disabled = !ids || locked || empty;
  // A ticked kind the refinements narrow shows a dash; a click unticks it.
  const partial = !refines && checked && counted?.visible != null && counted.total !== null && counted.visible < counted.total;
  return (
    <label
      data-refine={refines ? filter.id : undefined}
      className={`${FILTER_ROW_CLASS} ${!ids || ids.size === 0 ? "opacity-40" : ""} ${disabled ? "" : "cursor-pointer"}`}
      title={!ids ? OLD_BUNDLE_TITLE : empty ? EMPTY_TITLE : filter.description}
    >
      <input
        type="checkbox"
        className="shrink-0 accent-accent"
        checked={checked}
        ref={(el) => {
          if (el) el.indeterminate = partial;
        }}
        disabled={disabled}
        onChange={(e) => onToggle(filter.id, e.target.checked)}
      />
      <span className="w-3 shrink-0 text-center mono text-tan-3" aria-hidden="true">
        {filter.glyph}
      </span>
      <span className="flex-1 truncate">{filter.label}</span>
      <PreviewFilterCount count={counted} />
    </label>
  );
}
