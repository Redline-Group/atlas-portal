import type { PreviewDiff } from "../../lib/previewDiff";
import { usePreviewView } from "../../lib/previewView";
import { changedIds } from "../../lib/previewChangeKind";
import { ATLAS_POST_EDIT } from "../../lib/previewTreeView";
import { track } from "../../lib/analytics";
import { PreviewFilterPreset } from "./PreviewFilterPreset";

/** Default tree-view Show row (Unchanged + New + Modified). */
export function PreviewPostEdit({ diff, onPicked }: { diff: PreviewDiff; onPicked: () => void }) {
  const { merged, changeFilters, setFilterView } = usePreviewView();
  const pick = () => {
    track("preview_view_toggle", { view: "merged", changed_count: changedIds(diff).size, via: "menu" });
    setFilterView("merged", []);
    onPicked();
  };
  return (
    <PreviewFilterPreset
      preset={ATLAS_POST_EDIT}
      current={merged && !changeFilters.length}
      count={diff.unchanged ? diff.unchanged.size + diff.added.size + diff.changed.size : null}
      disabled={false}
      title={ATLAS_POST_EDIT.description}
      onClick={pick}
    />
  );
}
