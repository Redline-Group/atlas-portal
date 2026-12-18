import { useSelection } from "../../lib/selection";
import { useRecentCollections } from "../../lib/recentCollections";
import { usersEnabled } from "../../lib/usersEnabled";
import { track } from "../../lib/analytics";
import { ROUTES } from "@/lib/routes";
import { Link } from "../Link";
import { FILTER_HEADING_CLASS } from "../preview/PreviewFilterGroup";
import { useSelectionUnsaved } from "../selection/useSelectionUnsaved";
import { useOpenRecentCollection } from "../collections/useOpenRecentCollection";
import { CurrentSelectionRow, RecentCollectionRow } from "./CollectionsMenuRows";

/** The Collections radios in the Filter menu: the current selection, the
 *  collections last opened in this browser, and a link to the collections page.
 *  A recent is checked while it is the open collection in the selected-only view. */
export function CollectionsMenuSection() {
  const { ids, selectedOnly, setSelectedOnly, activeCollectionOpenedFrom } = useSelection();
  const recents = useRecentCollections();
  const openRecent = useOpenRecentCollection(useSelectionUnsaved());
  const active = selectedOnly ? recents.find((r) => r.id === activeCollectionOpenedFrom) : undefined;
  const showSelected = () => {
    track("selection_view_toggle", { view: "selected_only", count: ids.size, via: "menu" });
    setSelectedOnly(true);
  };
  return (
    <fieldset className="mt-1 pt-1" style={{ borderTop: "1px solid var(--border)" }}>
      <legend className={`${FILTER_HEADING_CLASS} float-left w-full`}>Collections</legend>
      <CurrentSelectionRow hasSelection={ids.size > 0} checked={selectedOnly && !active} disabled={ids.size === 0} onChange={showSelected} />
      {recents.map((r) => (
        <RecentCollectionRow key={r.id} recent={r} checked={r === active} onChange={() => void openRecent(r)} />
      ))}
      {usersEnabled() && (
        <Link to={ROUTES.COLLECTIONS} className="block px-2 py-0.5 mono text-tan-3 hover:text-tan" title="All collections" aria-label="All collections">
          …
        </Link>
      )}
    </fieldset>
  );
}
