import { useEffect, useRef, type ComponentProps, type CSSProperties } from "react";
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

const MENU_STYLE: CSSProperties = {
  background: "var(--surface)",
  border: "1px solid var(--border)",
  boxShadow: "0 10px 28px -8px var(--shadow-strong)",
};

/** The preview filter menu: the Presets radios, then each filter group as
 *  checkboxes. The menu stays open while you pick, so a radio moved by arrow
 *  key does not close it. Rows come from previewPresets.ts and the
 *  previewFilters.ts registry; where a selection lands is previewTreeView.ts. */
export function PreviewFilterMenu(props: ComponentProps<"div">) {
  const menuRef = useRef<HTMLDivElement>(null);
  // The menu mounts only while open, so it shows itself once on mount.
  useEffect(() => menuRef.current?.showPopover(), []);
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
    <div popover="manual"
      ref={menuRef}
      className="preview-filter-menu rounded-md p-1 font-sans text-[13px]" style={MENU_STYLE} data-preview-filter-menu="" {...props}>
      <PreviewFilterDeltaStyle />
      <PreviewPresets diff={diff} counts={counts.rows} />
      {PREVIEW_FILTER_GROUPS.map((g) => (
        <PreviewFilterGroup key={g.id} group={g} diff={diff} selected={selected} counts={counts.rows} onToggle={toggle} />
      ))}
      <PreviewFilterHint counts={counts} selected={selected} />
    </div>
  );
}
