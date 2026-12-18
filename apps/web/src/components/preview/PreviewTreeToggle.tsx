import { useRef } from "react";
import { useDataSource } from "../../lib/dataSource";
import { usePreviewView } from "../../lib/previewView";
import { usePreviewDiff } from "../../lib/previewDiff";
import { filterPreviewDocs } from "../../lib/previewFilters";
import { filterButtonLabel } from "../../lib/previewTreeView";
import { changedIds } from "../../lib/previewChangeKind";
import { track } from "../../lib/analytics";
import { useDismissiblePopover } from "../chat/useLightDismiss";
import { TREE_TOGGLE_BAR_CLASS, treeToggleBarStyle } from "../tree/togglePill";
import { TreeBarClearButton } from "../tree/TreeBarClearButton";
import { PreviewFilterTrigger } from "./PreviewFilterTrigger";
import { PreviewFilterMenu } from "./PreviewFilterMenu";

const MENU_ID = "preview-filter-menu";
const COLLECTION_VIEW_LABEL = "Collection";

// Sits above the tree in preview mode: one Filter button, reading "All" in the
// default view, whose menu picks a preset or which changes to show
// (previewFilters.ts), then × back to All once filtered. The view is shared state, so it filters both this sidebar
// AND the reader area. The menu hangs off the whole bar (index.css,
// .preview-filter-menu), at least as wide as it.
export function PreviewTreeToggle() {
  const { preview } = useDataSource();
  const { onlyChanged, setOnlyChanged, merged, collectionView, changeFilters } = usePreviewView();
  const diff = usePreviewDiff();
  const barRef = useRef<HTMLDivElement>(null);
  const [open, setOpen] = useDismissiblePopover(barRef, { claimEscape: true });
  if (!preview) return null;
  const filtered = onlyChanged || merged || collectionView;

  const clear = () => {
    track("preview_view_toggle", { view: "all", changed_count: changedIds(diff).size, via: "clear" });
    setOnlyChanged(false);
    setOpen(false);
  };

  return (
    <div ref={barRef} className={`${TREE_TOGGLE_BAR_CLASS} preview-filter-bar`} style={treeToggleBarStyle(filtered)}>
      <PreviewFilterTrigger
        active={filtered}
        label={collectionView ? COLLECTION_VIEW_LABEL : filterButtonLabel(merged, onlyChanged, changeFilters)}
        count={onlyChanged ? filterPreviewDocs(diff, changeFilters).size : null}
        open={open}
        menuId={MENU_ID}
        onClick={() => setOpen((v) => !v)}
      />
      {filtered && <TreeBarClearButton label="Clear filter" onClick={clear} />}
      {open && <PreviewFilterMenu id={MENU_ID} />}
    </div>
  );
}
