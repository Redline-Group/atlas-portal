import type { PreviewDiff } from "../../lib/previewDiff";
import { usePreviewView } from "../../lib/previewView";
import { changedIds } from "../../lib/previewChangeKind";
import { PREVIEW_PRESETS, currentPreset, type PreviewPreset } from "../../lib/previewPresets";
import { presetKey, type FilterCounts } from "../../lib/previewFilterCounts";
import { track } from "../../lib/analytics";
import { FILTER_HEADING_CLASS } from "./PreviewFilterGroup";
import { PreviewFilterPreset } from "./PreviewFilterPreset";

/** The Presets radio group at the top of the preview filter menu. Picking one
 *  writes its view and clears the boxes below; the menu stays open. */
export function PreviewPresets({ diff, counts }: { diff: PreviewDiff; counts: FilterCounts["rows"] }) {
  const { onlyChanged, merged, collectionView, changeFilters, setFilterView } = usePreviewView();
  const current = collectionView ? null : currentPreset(onlyChanged ? "changed" : merged ? "merged" : null, changeFilters);
  const pick = (p: PreviewPreset) => {
    track("preview_view_toggle", { view: p.subset ?? "all", changed_count: changedIds(diff).size, via: "menu" });
    setFilterView(p.subset, []);
  };
  return (
    <fieldset>
      <legend className={`${FILTER_HEADING_CLASS} float-left w-full`}>Presets</legend>
      {PREVIEW_PRESETS.map((p) => (
        <PreviewFilterPreset
          key={p.label}
          name="preview-preset"
          preset={p}
          count={counts.get(presetKey(p.label))}
          checked={current === p}
          onChange={() => pick(p)}
        />
      ))}
    </fieldset>
  );
}
