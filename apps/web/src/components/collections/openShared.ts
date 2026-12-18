import { getSharedCollection } from "../../lib/collectionsApi";
import { getSharedConversationCollection } from "../../lib/conversationsApi";
import { recordRecentCollection } from "../../lib/recentCollections";
import type { useSelection } from "../../lib/selection";
import { track } from "../../lib/analytics";
import { UNNAMED_COLLECTION } from "@/lib/collectionLabel";

type Opened = { id: string; name: string | null; ids: string[]; hiddenCount?: number };
type OpenerSelection = Pick<ReturnType<typeof useSelection>, "replace" | "setActiveCollectionId" | "setActiveCollectionName">;

// A /c/<id> link is either a saved collection or a conversation's auto
// collection (a conversation's id is its share token). The two id spaces are
// separate uuids, so trying the saved collection first can never shadow one.
// Inside a preview, `sha` filters the ids to that preview's atlas.
export const loadShared = (id: string, sha?: string): Promise<Opened> =>
  getSharedCollection(id, sha).catch(() => getSharedConversationCollection(id));

// Loads a shared collection into the selection. The active collection id is
// cleared unconditionally: a shared collection is never the viewer's to
// overwrite, and an empty replace() leaves a stale own id in place
// (selection.tsx's empties-effect bails after a replace), so Save's "Update"
// would otherwise PATCH the viewer's previous collection.
export function applyShared(sel: OpenerSelection, linkId: string, c: Opened): void {
  const name = c.name ?? UNNAMED_COLLECTION;
  sel.replace(c.ids);
  sel.setActiveCollectionId(null);
  sel.setActiveCollectionName(name, c.hiddenCount ?? 0, linkId);
  recordRecentCollection({ id: linkId, name, kind: "shared" });
  track("collection_open_shared", { id: c.id, count: c.ids.length });
}
