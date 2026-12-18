import { useLocation } from "wouter";
import { useDataSource } from "../../lib/dataSource";
import { useSelection } from "../../lib/selection";
import { track } from "../../lib/analytics";
import { ROUTES } from "@/lib/routes";
import { TREE_TOGGLE_BAR_CLASS, TREE_TOGGLE_PILL_CLASS, togglePillStyle, treeToggleBarStyle } from "../tree/togglePill";
import { usersEnabled } from "../../lib/usersEnabled";
import { OpenCollectionsButton } from "./OpenCollectionsButton";
import { SaveCollectionButton } from "./SaveCollectionButton";
import { SaveCollectionModal } from "./SaveCollectionModal";
import { SelectedPill } from "./SelectedPill";
import { SelectionMissingNote } from "./SelectionMissingNote";
import { useResumeSave } from "./useResumeSave";

// The "All" pill. In preview the filter bar above owns the view, so this pill
// shows only as the way back from the selected-only view.
function AllPill({ count }: { count: number }) {
  const { preview } = useDataSource();
  const { selectedOnly, setSelectedOnly } = useSelection();
  if (preview && !selectedOnly) return null;
  return (
    <button
      className={`${TREE_TOGGLE_PILL_CLASS} shrink-0`}
      style={togglePillStyle(!selectedOnly, "var(--tan)")}
      onClick={() => {
        track("selection_view_toggle", { view: "all", count });
        setSelectedOnly(false);
      }}
    >
      All
    </button>
  );
}

// Bar above the tree. "All" plus, once docs are selected, a "Selected · n"
// filter with a clear (×), a save-as-collection button, and the collections
// button. The bar always shows on the /atlas route; off it (the home/search
// pages, where the tree is also mounted) it shows only once something is
// selected. In preview it sits under the preview filter bar. Below it, in the
// selected-only view, a line says how many selected documents this atlas lacks.
export function SelectionTreeToggle() {
  const [location] = useLocation();
  const { ids, selectedOnly } = useSelection();
  const [showSave, setShowSave] = useResumeSave();

  const count = ids.size;
  const inReader = location === ROUTES.ATLAS;
  if (!inReader && count === 0) return null;

  const openSave = () => {
    track("collection_save_open", { count });
    setShowSave(true);
  };

  return (
    <>
      <div className={TREE_TOGGLE_BAR_CLASS} style={treeToggleBarStyle(selectedOnly && count > 0)}>
        <AllPill count={count} />

        {count > 0 && <SelectedPill />}

        <div className="flex-1" />

        {/* Saving needs the auth + collections backend, which only exists when
            logins are enabled. In static builds hide the affordance rather than
            offer a sign-in that dead-ends at a disabled /api/auth. */}
        {count > 0 && usersEnabled() && <SaveCollectionButton onOpen={openSave} />}

        {/* Jump to the full Collections page (a users feature, same gate as save). */}
        {usersEnabled() && <OpenCollectionsButton />}

        {showSave && <SaveCollectionModal ids={[...ids]} onClose={() => setShowSave(false)} />}
      </div>
      <SelectionMissingNote />
    </>
  );
}
