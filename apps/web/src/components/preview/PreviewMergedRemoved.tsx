import { usePreviewDiff } from "../../lib/previewDiff";
import { usePreviewView } from "../../lib/previewView";
import { changeKind } from "../../lib/previewChangeKind";
import type { LoadedData } from "@/lib/atlasHelpers";
import { NoticeBar } from "../atlas/AtlasLoadStates";

/** True when the tree view hides `id` from the loaded bundle. */
export function useMergedHidesRemoved(id: string, data: LoadedData | null): boolean {
  const { merged } = usePreviewView();
  const diff = usePreviewDiff();
  if (!merged || !id || !data?.complete || data.atlas.docs[id]) return false;
  return changeKind(diff, id) !== null;
}

/** Stands in for a linked document hidden by the tree view so the reader does not call it "not found". */
export function PreviewMergedRemoved() {
  const { setOnlyChanged } = usePreviewView();
  return (
    <NoticeBar
      role="status"
      className="flex flex-col items-center justify-center gap-3 py-24 text-sm text-tan-3"
      message="The current preview filter hides this document."
      action="show all"
      onAction={() => setOnlyChanged(false)}
    />
  );
}
