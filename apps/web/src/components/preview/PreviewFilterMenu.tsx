import type { ComponentProps, CSSProperties } from "react";
import { useDiffWithUnchanged } from "../../lib/previewUnchanged";
import { viewFor, viewSelection } from "../../lib/previewTreeView";
import { usePreviewView } from "../../lib/previewView";
import {
  PREVIEW_FILTER_GROUPS,
  PREVIEW_FILTER_IDS,
  PREVIEW_FILTER_PRESETS,
  filterPreviewDocs,
  matchingPreset,
  presetAvailable,
  type PreviewFilterId,
  type PreviewFilterPreset as Preset,
} from "../../lib/previewFilters";
import { toggleFilter } from "../../lib/previewFilterTicks";
import { track } from "../../lib/analytics";
import { FILTER_HEADING_CLASS, PreviewFilterGroup } from "./PreviewFilterGroup";
import { PreviewFilterPreset } from "./PreviewFilterPreset";
import { PreviewPostEdit } from "./PreviewPostEdit";
import { PreviewFilterDeltaStyle } from "./PreviewFilterCount";

const MENU_STYLE: CSSProperties = {
  background: "var(--surface)",
  border: "1px solid var(--border)",
  boxShadow: "0 10px 28px -8px var(--shadow-strong)",
};

// z-40 clears the hovered tree row and its split-view hint, both z-index 30
// (index.css, .tree-row:hover).
/** The preview filter menu: "Atlas Post-Edit" and the presets (pick one,
 *  menu closes), then each filter group as checkboxes (menu stays open). Every
 *  row carries the count it would show. Rows are read from the
 *  previewFilters.ts registry; where a selection lands is previewTreeView.ts. */
export function PreviewFilterMenu({ onPicked, ...props }: ComponentProps<"div"> & { onPicked: () => void }) {
  const diff = useDiffWithUnchanged();
  const { onlyChanged, merged, changeFilters, setFilterView } = usePreviewView();
  const ticked = viewSelection(onlyChanged ? "changed" : merged ? "tree" : "all", changeFilters);
  const current = onlyChanged ? matchingPreset(ticked) : undefined;

  const apply = (next: readonly PreviewFilterId[], via: string) => {
    const ordered = PREVIEW_FILTER_IDS.filter((id) => next.includes(id));
    const view = viewFor(ordered, diff);
    track("preview_filter_change", { filters: ordered, via, view: view.subset ?? "all", count: filterPreviewDocs(diff, ordered).size });
    setFilterView(view.subset, view.change);
  };
  const toggle = (id: PreviewFilterId, on: boolean) => apply(toggleFilter(ticked, id, on, diff), id);
  const pickPreset = (p: Preset) => (apply(p.filters, `preset:${p.label}`), onPicked());

  return (
    <div className="absolute left-2 right-2 top-full mt-1 z-40 max-w-xs rounded-md p-1 font-sans text-[13px]" style={MENU_STYLE} data-preview-filter-menu="" {...props}>
      <PreviewFilterDeltaStyle />
      <h3 className={FILTER_HEADING_CLASS}>Show</h3>
      <PreviewPostEdit diff={diff} onPicked={onPicked} />
      {PREVIEW_FILTER_PRESETS.map((p) => (
        <PreviewFilterPreset
          key={p.label}
          preset={p}
          current={current === p}
          count={presetAvailable(p, diff) ? filterPreviewDocs(diff, p.filters).size : null}
          onClick={() => pickPreset(p)}
        />
      ))}
      {PREVIEW_FILTER_GROUPS.map((g) => (
        <PreviewFilterGroup key={g.id} group={g.id} label={g.label} diff={diff} selected={ticked} onToggle={toggle} />
      ))}
    </div>
  );
}
