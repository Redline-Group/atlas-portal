import type { PreviewDiff } from "./previewDiff";
import { changedIds } from "./previewChangeKind";
import { PREVIEW_FILTER_PRESETS } from "./previewFilters";
import { ATLAS_POST_EDIT } from "./previewTreeView";

// The Presets rows at the top of the preview filter menu, one radio each. A
// preset is a whole view with no extra filters; ticking boxes below leaves
// every radio clear. All is the default view and stores no `subset` at all.

export type PresetSubset = "merged" | "changed" | null;

export interface PreviewPreset {
  label: string;
  description: string;
  subset: PresetSubset;
  /** Docs the view shows; null until the menu knows the unchanged set. */
  docs: (diff: PreviewDiff) => ReadonlySet<string> | null;
}

const withUnchanged = (d: PreviewDiff, ids: Iterable<string>) => (d.unchanged ? new Set([...d.unchanged, ...ids]) : null);

export const PREVIEW_PRESETS: readonly PreviewPreset[] = [
  {
    label: "All",
    description: "Every document, with the ones this preview removes shown faint where they stood",
    subset: null,
    docs: (d) => withUnchanged(d, changedIds(d)),
  },
  { ...ATLAS_POST_EDIT, subset: "merged", docs: (d) => withUnchanged(d, [...d.added, ...d.changed]) },
  { ...PREVIEW_FILTER_PRESETS[0], subset: "changed", docs: changedIds },
];

/** The preset the URL state is on, if it is on one. */
export function currentPreset(subset: PresetSubset, changeFilters: readonly unknown[]): PreviewPreset | undefined {
  return changeFilters.length ? undefined : PREVIEW_PRESETS.find((p) => p.subset === subset);
}
