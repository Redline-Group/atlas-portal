import { useEffect, useState } from "react";
import { useLocation } from "wouter";
import { Link } from "../Link";
import { useSelection } from "../../lib/selection";
import { useDataSource } from "../../lib/dataSource";
import { getSharedCollection } from "../../lib/collectionsApi";
import { getSharedConversationCollection } from "../../lib/conversationsApi";
import { track } from "../../lib/analytics";
import { ROUTES } from "@/lib/routes";
import { UNNAMED_COLLECTION } from "@/lib/collectionLabel";

// /c/:id — opens a SHARED collection (public read, works logged-out), saved or
// conversation-built, in the atlas the link names: live, or the preview whose
// router base it sits under. Loads the ids into the working selection and hands
// off to the reader's selected-only view, replacing what the viewer had selected.
//
// The active collection ID is cleared unconditionally: a shared collection is
// never the viewer's to overwrite, and an empty replace() leaves a stale own id
// in place (selection.tsx's empties-effect bails after a replace), so Save's
// "Update" would otherwise PATCH the viewer's previous collection.
//
// A /c/<id> link is either a saved collection or a conversation's auto
// collection (a conversation's id is its share token). The two id spaces are
// separate uuids, so trying the saved collection first can never shadow one.
type Opened = { id: string; name: string | null; ids: string[]; hiddenCount?: number };

const loadShared = (id: string, sha?: string): Promise<Opened> =>
  getSharedCollection(id, sha).catch(() => getSharedConversationCollection(id));

export function SharedCollectionOpener({ id }: { id: string }) {
  const { replace, setActiveCollectionId, setActiveCollectionName } = useSelection();
  const sha = useDataSource().preview?.sha;
  const [, navigate] = useLocation();
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let alive = true;
    loadShared(id, sha)
      .then((c) => {
        if (!alive) return;
        replace(c.ids);
        setActiveCollectionId(null);
        setActiveCollectionName(c.name ?? UNNAMED_COLLECTION, c.hiddenCount ?? 0);
        track("collection_open_shared", { id: c.id, count: c.ids.length });
        navigate(`${ROUTES.ATLAS}?subset=selected`, { replace: true });
      })
      .catch(() => alive && setError("This shared collection could not be found."));
    return () => {
      alive = false;
    };
  }, [id, sha, replace, setActiveCollectionId, setActiveCollectionName, navigate]);

  return (
    <div className="flex flex-col items-center justify-center flex-1 py-24 gap-3 text-center px-4">
      {error ? (
        <>
          <p className="text-sm mono" style={{ color: "var(--error-text)" }}>
            {error}
          </p>
          <Link to={ROUTES.ATLAS} className="text-xs mono text-accent hover:underline">
            ← back to the atlas
          </Link>
        </>
      ) : (
        <p className="mono text-xs text-tan-3">Opening shared collection…</p>
      )}
    </div>
  );
}
