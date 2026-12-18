import { useSelection } from "../../lib/selection";

/** Empties the selection and leaves the selected-only view in one URL write.
 *  Also drops the active collection, so the next doc ticked starts unnamed. */
export function useClearSelection(): () => void {
  const { clear, setSelectedOnly, setActiveCollectionId, setActiveCollectionName } = useSelection();
  return () => {
    clear();
    setSelectedOnly(false);
    setActiveCollectionId(null);
    setActiveCollectionName(null);
  };
}
