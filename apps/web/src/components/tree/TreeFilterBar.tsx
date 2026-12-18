import { useRef, useState } from "react";
import { useLocation } from "wouter";
import { useDataSource } from "../../lib/dataSource";
import { useSelection } from "../../lib/selection";
import { usersEnabled } from "../../lib/usersEnabled";
import { track } from "../../lib/analytics";
import { ROUTES } from "@/lib/routes";
import { useDismissiblePopover } from "../chat/useLightDismiss";
import { OpenCollectionsButton } from "../selection/OpenCollectionsButton";
import { SaveCollectionButton } from "../selection/SaveCollectionButton";
import { SaveCollectionModal } from "../selection/SaveCollectionModal";
import { SelectionMissingNote } from "../selection/SelectionMissingNote";
import { useResumeSave } from "../selection/useResumeSave";
import { TREE_TOGGLE_BAR_CLASS, treeToggleBarStyle } from "./togglePill";
import { SelectionChip } from "./SelectionChip";
import { useCompactChip } from "./useCompactChip";
import { TreeFilterMenu } from "./TreeFilterMenu";
import { TreeFilterSections } from "./TreeFilterSections";
import { TreeFilterTrigger } from "./TreeFilterTrigger";
import { useTreeFilter } from "./useTreeFilter";

const MENU_ID = "tree-filter-menu";

// The bar above the tree, on live and in preview: the Filter button, then the
// "N selected" chip, the save (disk) icon and the collections (folder) icon. The view is
// shared state, so it filters both this sidebar and the reader. On live, off
// /atlas (the home and search pages also mount the tree), it shows only once
// something is selected. Below it, a line says how many selected documents
// this atlas lacks.
export function TreeFilterBar() {
  const [location] = useLocation();
  const { preview } = useDataSource();
  const { ids } = useSelection();
  const filter = useTreeFilter();
  const barRef = useRef<HTMLDivElement>(null);
  const [open, setOpen] = useDismissiblePopover(barRef, { claimEscape: true });
  const compactChip = useCompactChip(barRef, `${filter.label}|${filter.count}|${ids.size}`);
  // Which control opened the menu; the chip makes the selection's row flash (index.css).
  const [openedFrom, setOpenedFrom] = useState<"button" | "chip">("button");
  const openFrom = (from: "button" | "chip") => {
    if (!open) setOpenedFrom(from);
    setOpen(from === "chip" || !open);
  };
  if (!preview && location !== ROUTES.ATLAS && ids.size === 0) return null;
  const filtered = filter.mode !== "all";

  return (
    <>
      <div ref={barRef} className={`${TREE_TOGGLE_BAR_CLASS} tree-filter-bar`} style={treeToggleBarStyle(filtered)}>
        <TreeFilterTrigger active={filtered} label={filter.label} count={filter.count} open={open} menuId={MENU_ID} onClick={() => openFrom("button")} />
        <div className="flex-1" data-tree-bar-spacer="" />
        <SelectionChip onOpen={() => openFrom("chip")} compact={compactChip} />
        <BarActions ids={ids} />
        {open && (
          <TreeFilterMenu id={MENU_ID} data-opened-from={openedFrom}>
            <TreeFilterSections preview={!!preview} />
          </TreeFilterMenu>
        )}
      </div>
      <SelectionMissingNote />
    </>
  );
}

// Saving needs the auth + collections backend, which exists only when logins are enabled.
function BarActions({ ids }: { ids: ReadonlySet<string> }) {
  const [showSave, setShowSave] = useResumeSave();
  if (!usersEnabled()) return null;
  const openSave = () => {
    track("collection_save_open", { count: ids.size });
    setShowSave(true);
  };
  return (
    <>
      {ids.size > 0 && <SaveCollectionButton onOpen={openSave} />}
      <OpenCollectionsButton />
      {showSave && <SaveCollectionModal ids={[...ids]} onClose={() => setShowSave(false)} />}
    </>
  );
}
