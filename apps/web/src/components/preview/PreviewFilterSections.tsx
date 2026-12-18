import type { ReactNode } from "react";
import { useDiffWithUnchanged } from "../../lib/previewUnchanged";
import { viewFor, viewSelection } from "../../lib/previewTreeView";
import { usePreviewView } from "../../lib/previewView";
import { PREVIEW_FILTER_GROUPS, PREVIEW_FILTER_IDS, filterPreviewDocs, type PreviewFilterId } from "../../lib/previewFilters";
import { toggleFilter } from "../../lib/previewFilterTicks";
import { filterCounts } from "../../lib/previewFilterCounts";
import { track } from "../../lib/analytics";
import { PreviewFilterGroup } from "./PreviewFilterGroup";
import { PreviewPresets } from "./PreviewPresets";
import { PreviewFilterDeltaStyle } from "./PreviewFilterCount";
import { PreviewFilterHint } from "./PreviewFilterHint";

/** The preview part of the Filter menu: the Presets radios, then `children`
 *  (the Collections section), then each filter group as checkboxes, then the hint.
 *  Rows come from previewPresets.ts and the previewFilters.ts registry; where a
 *  selection lands is previewTreeView.ts. */
export function PreviewFilterSections({ children }: { children?: ReactNode }) {
  const diff = useDiffWithUnchanged();
  const { onlyChanged, merged, changeFilters, setFilterView } = usePreviewView();
  const selected = viewSelection(onlyChanged ? "changed" : merged ? "tree" : "all", changeFilters);

  const apply = (next: readonly PreviewFilterId[], via: string) => {
    const ordered = PREVIEW_FILTER_IDS.filter((id) => next.includes(id));
    const view = viewFor(ordered, diff);
    track("preview_filter_change", { filters: ordered, via, view: view.subset ?? "all", count: filterPreviewDocs(diff, ordered).size });
    setFilterView(view.subset, view.change);
  };
  const toggle = (id: PreviewFilterId, on: boolean) => apply(toggleFilter(selected, id, on, diff), id);
  const counts = filterCounts(diff, selected);

  return (
    <>
      <PreviewFilterDeltaStyle />
      <PreviewPresets diff={diff} counts={counts.rows} />
      {children}
      {PREVIEW_FILTER_GROUPS.map((g) => (
        <PreviewFilterGroup key={g.id} group={g} diff={diff} selected={selected} counts={counts.rows} onToggle={toggle} />
      ))}
      <PreviewFilterHint counts={counts} selected={selected} />
    </>
  );
}
