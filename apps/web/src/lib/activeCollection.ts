import { useCallback, useEffect, useMemo, useRef, useState } from "react";

// The collection the selection was opened from, if any: `id` only for one the
// viewer owns (Save can "Update" it), `name` for the tree bar's label,
// `hiddenCount` for the ids a shared read left out because this atlas lacks them,
// and `openedFrom` for the id it was opened by, owned or not (the recent
// collections in the Filter menu match on it).
//
// A manual edit makes the selection something other than the collection that
// was opened. An owned collection keeps its name; a shared or conversation-built
// one has no id, is not theirs to overwrite, and stops claiming its name and
// where it came from. Opening a collection (replace) is not an edit.
// Setting a name always sets the hidden count, so no opener inherits a stale one.
const NO_NAME = { name: null, hiddenCount: 0, openedFrom: null } as const;
type Named = { name: string | null; hiddenCount: number; openedFrom: string | null };

export function useActiveCollection() {
  const [id, setId] = useState<string | null>(null);
  const [named, setNamed] = useState<Named>(NO_NAME);
  // Mirror of `id` for the stable edit callbacks that call dropUnownedName.
  const idRef = useRef<string | null>(null);
  useEffect(() => {
    idRef.current = id;
  }, [id]);
  const setName = useCallback((name: string | null, hiddenCount = 0, openedFrom: string | null = null) => setNamed({ name, hiddenCount, openedFrom }), []);
  const dropUnownedName = useCallback(() => idRef.current === null && setNamed(NO_NAME), []);
  const resetCollection = useCallback(() => {
    setId(null);
    setNamed(NO_NAME);
  }, []);
  const { name, hiddenCount, openedFrom } = named;
  const collection = useMemo(
    () => ({ activeCollectionId: id, setActiveCollectionId: setId, activeCollectionName: name, activeCollectionHiddenCount: hiddenCount, activeCollectionOpenedFrom: openedFrom, setActiveCollectionName: setName }),
    [id, name, hiddenCount, openedFrom, setName],
  );
  return { collection, dropUnownedName, resetCollection };
}
