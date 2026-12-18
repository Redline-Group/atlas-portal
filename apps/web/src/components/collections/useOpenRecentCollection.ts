import { useLocation } from "wouter";
import { useSelection } from "../../lib/selection";
import { useDataSource } from "../../lib/dataSource";
import { getCollection } from "../../lib/collectionsApi";
import { forgetRecentCollection, type RecentCollection } from "../../lib/recentCollections";
import { openInReader } from "../../hooks/useOpenConversationCollection";
import { track } from "../../lib/analytics";
import { ROUTES } from "@/lib/routes";
import { applyShared, loadShared } from "./openShared";
import { useOpenOwnCollection } from "./useOpenOwnCollection";

export const replaceSelectionPrompt = (name: string) => `Replace your unsaved selection with “${name}”?`;

// Reopens a recent collection the way its kind first opened, in the atlas the
// viewer is in now. Asks first when the selection is unsaved. One that no longer
// opens (deleted, or not readable) leaves the recents.
export function useOpenRecentCollection(unsaved: boolean): (r: RecentCollection) => Promise<void> {
  const sel = useSelection();
  const openOwn = useOpenOwnCollection();
  const sha = useDataSource().preview?.sha;
  const [, navigate] = useLocation();
  const open = async (r: RecentCollection) => {
    if (r.kind === "conversation") return openInReader(r.id, sel, navigate);
    if (r.kind !== "shared") return openOwn(await getCollection(r.id));
    applyShared(sel, r.id, await loadShared(r.id, sha));
    navigate(`${ROUTES.ATLAS}?subset=selected`);
  };
  return async (r) => {
    if (unsaved && !window.confirm(replaceSelectionPrompt(r.name))) return;
    track("collection_open_recent", { kind: r.kind });
    await open(r).catch(() => forgetRecentCollection(r.id));
  };
}
