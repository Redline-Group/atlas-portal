import { usePreviewDiff } from "../../lib/previewDiff";
import { usePreviewView } from "../../lib/previewView";
import { changedIds } from "../../lib/previewChangeKind";
import type { LoadedData } from "@/lib/atlasHelpers";
import { NoticeBar } from "../atlas/AtlasLoadStates";

const CLASS_NAME = "flex flex-col items-center justify-center gap-3 py-24 text-sm text-tan-3";

/** True when the tree view (Unchanged ticked) hides `id`: a change the
 *  ticked filters leave out, so the loaded bundle does not hold it. */
export function useMergedHidesRemoved(id: string, data: LoadedData | null): boolean {
  const { merged } = usePreviewView();
  const diff = usePreviewDiff();
  if (!merged || !id || !data?.complete || data.atlas.docs[id]) return false;
  return changedIds(diff).has(id);
}

/** Stands in for a document reached by link while the tree view hides it,
 *  so the reader does not call it "not found". */
export function PreviewMergedRemoved() {
  const { setOnlyChanged } = usePreviewView();
  return (
    <NoticeBar
      role="status"
      className={CLASS_NAME}
      message="The current preview filter hides this document."
      action="show all"
      onAction={() => setOnlyChanged(false)}
    />
  );
}
