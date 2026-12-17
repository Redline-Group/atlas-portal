import type { PreviewDiff } from "../../lib/previewDiff";
import { usePreviewView } from "../../lib/previewView";
import { changedIds } from "../../lib/previewChangeKind";
import { ATLAS_POST_EDIT } from "../../lib/previewPostEdit";
import { track } from "../../lib/analytics";
import { PreviewFilterPreset } from "./PreviewFilterPreset";

const PRESET = { ...ATLAS_POST_EDIT, filters: [] };

/** The first Show row in the preview filter menu: the tree view's default,
 *  Unchanged + New + Modified (previewTreeView.ts). It counts every document
 *  but the removed ones; no count until the menu has the unchanged set. */
export function PreviewPostEdit({ diff, onPicked }: { diff: PreviewDiff; onPicked: () => void }) {
  const { merged, changeFilters, setMerged } = usePreviewView();
  const pick = () => {
    track("preview_view_toggle", { view: "merged", changed_count: changedIds(diff).size, via: "menu" });
    setMerged();
    onPicked();
  };
  return (
    <PreviewFilterPreset
      preset={PRESET}
      current={merged && !changeFilters.length}
      count={diff.unchanged ? diff.unchanged.size + diff.added.size + diff.changed.size : null}
      disabled={false}
      title={ATLAS_POST_EDIT.description}
      onClick={pick}
    />
  );
}
