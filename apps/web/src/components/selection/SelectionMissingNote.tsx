import { useCurrentDocs } from "../../hooks/useCurrentDocs";
import { countMissing } from "../../lib/missingDocs";
import { useSelection } from "../../lib/selection";
import { MissingDocsNote } from "../collections/MissingDocsNote";

function MissingCount({ ids, hiddenCount }: { ids: ReadonlySet<string>; hiddenCount: number }) {
  const docs = useCurrentDocs();
  return <MissingDocsNote count={countMissing(ids, docs) + hiddenCount} className="px-3 py-1.5 mono text-[11px]" />;
}

/** Under the tree bar in the selected-only view: the selected ids this atlas
 *  lacks, plus the ones a shared read already left out. The tree hides both.
 *  Docs load only once that view is on. */
export function SelectionMissingNote() {
  const { ids, selectedOnly, activeCollectionHiddenCount } = useSelection();
  if (!selectedOnly || (ids.size === 0 && activeCollectionHiddenCount === 0)) return null;
  return <MissingCount ids={ids} hiddenCount={activeCollectionHiddenCount} />;
}
