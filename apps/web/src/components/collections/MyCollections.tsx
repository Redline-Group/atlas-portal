import { useCollections } from "../../hooks/useCollections";
import { useCurrentDocs } from "../../hooks/useCurrentDocs";
import { track } from "../../lib/analytics";
import type { Collection } from "../../lib/collectionsApi";
import { CollectionCard } from "./CollectionCard";
import { ListGate } from "./ListGate";
import { useOpenOwnCollection } from "./useOpenOwnCollection";

const EMPTY = {
  user: "No collections yet — select documents in the reader and save them.",
  agent: "No collections from agents yet.",
} as const;

// The signed-in user's collections of one origin: the ones they saved, or the
// ones an agent made for them. Each can be reopened into the atlas reader
// (selected-only view), renamed, or deleted. Doc titles are resolved from the
// current atlas's docs (best-effort — a bare count until docs.json lands).
export function MyCollections({ origin }: { origin: "user" | "agent" }) {
  const { collections: all, loading, error, rename, remove } = useCollections();
  const collections = all.filter((c) => (c.origin ?? "user") === origin);
  const openCollection = useOpenOwnCollection();
  const docs = useCurrentDocs();

  const deleteCollection = async (c: Collection) => {
    if (!window.confirm(`Delete collection "${c.name}"? This can't be undone.`)) return;
    await remove(c.id);
    track("collection_delete", { id: c.id });
  };

  const empty = collections.length === 0 ? EMPTY[origin] : null;
  return (
    <ListGate loading={loading} error={error} errorPrefix="Failed to load collections" empty={empty}>
      <div className="space-y-3">
        {collections.map((c) => (
          <CollectionCard
            key={c.id}
            collection={c}
            docs={docs}
            onOpen={() => openCollection(c)}
            onRename={(name) => rename(c.id, name)}
            onDelete={() => deleteCollection(c)}
          />
        ))}
      </div>
    </ListGate>
  );
}
