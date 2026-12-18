import { useCallback, useEffect, useMemo, useRef, useState } from "react";

// The collection the selection was opened from, if any: `id` only for one the
// viewer owns (Save can "Update" it), `name` for the view pill, and
// `hiddenCount` for the ids a shared read left out because this atlas lacks them.
//
// A manual edit makes the selection something other than the collection that
// was opened. An owned collection keeps its name; a shared or conversation-built
// one has no id, is not theirs to overwrite, and stops claiming its name — the
// pill falls back to "Selected". Opening a collection (replace) is not an edit.
// Setting a name always sets the hidden count, so no opener inherits a stale one.
const NO_NAME = { name: null, hiddenCount: 0 } as const;

export function useActiveCollection() {
  const [id, setId] = useState<string | null>(null);
  const [named, setNamed] = useState<{ name: string | null; hiddenCount: number }>(NO_NAME);
  // Mirror of `id` for the stable edit callbacks that call dropUnownedName.
  const idRef = useRef<string | null>(null);
  useEffect(() => {
    idRef.current = id;
  }, [id]);
  const setName = useCallback((name: string | null, hiddenCount = 0) => setNamed({ name, hiddenCount }), []);
  const dropUnownedName = useCallback(() => idRef.current === null && setNamed(NO_NAME), []);
  const resetCollection = useCallback(() => {
    setId(null);
    setNamed(NO_NAME);
  }, []);
  const { name, hiddenCount } = named;
  const collection = useMemo(
    () => ({ activeCollectionId: id, setActiveCollectionId: setId, activeCollectionName: name, activeCollectionHiddenCount: hiddenCount, setActiveCollectionName: setName }),
    [id, name, hiddenCount, setName],
  );
  return { collection, dropUnownedName, resetCollection };
}
