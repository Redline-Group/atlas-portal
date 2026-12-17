import { PREVIEW_FILTERS, describeFilters, type PreviewFilterId } from "./previewFilters";

/** The first Show row in the preview filter menu: every document the preview
 *  keeps, changed or not, with its removed documents left out. It is the tree
 *  view's default (previewTreeView.ts), so it stores no `change=`. */
export const ATLAS_POST_EDIT = {
  label: "Atlas Post-Edit",
  description: "Every document as it reads once this edit lands, without the ones it removes",
} as const;

const KINDS = PREVIEW_FILTERS.filter((f) => f.group === "kind");
const short = (ids: readonly PreviewFilterId[]) => PREVIEW_FILTERS.filter((f) => ids.includes(f.id)).map((f) => f.short ?? f.label);

/** The tree view's name: its kinds ("All" for all four, the row's name for
 *  the default three), then any other ticked filter. */
function treeLabel(selected: readonly PreviewFilterId[]): string {
  const kinds = KINDS.filter((f) => selected.includes(f.id)).map((f) => f.id);
  const rest = selected.filter((id) => !kinds.includes(id));
  const head = !kinds.length || (kinds.length === 3 && !kinds.includes("removed")) ? ATLAS_POST_EDIT.label : kinds.length === KINDS.length ? "All" : short(kinds).join(" · ");
  return [head, ...short(rest)].join(" · ");
}

/** What the filter button says for the current view. */
export function filterButtonLabel(merged: boolean, onlyChanged: boolean, selected: readonly PreviewFilterId[]): string {
  if (merged) return treeLabel(selected);
  return onlyChanged ? describeFilters(selected) : "Filter";
}
