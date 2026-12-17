import { useMemo } from "react";
import { useDataSource } from "./dataSource";
import { loadAtlas } from "./docs";
import { usePreviewDiff, type PreviewDiff } from "./previewDiff";
import { useLoaded } from "../hooks/useAtlasData";

/** The diff with `unchanged` filled in from the preview bundle, for the filter
 *  menu's counts. The bundle never holds a removed document, so every doc it
 *  holds that the preview did not add or change is unchanged. The tree has
 *  already loaded the bundle, so this reads the cache. The load is deferred so
 *  one that throws becomes a soft rejection: Unchanged then stays greyed. */
export function useDiffWithUnchanged(): PreviewDiff {
  const diff = usePreviewDiff();
  const { base } = useDataSource();
  const bundle = useLoaded(() => Promise.resolve(base).then(loadAtlas), { soft: true });
  return useMemo(() => {
    if (!bundle || diff.pending) return diff;
    const unchanged = new Set(Object.keys(bundle.docs).filter((id) => !diff.added.has(id) && !diff.changed.has(id)));
    return { ...diff, unchanged };
  }, [bundle, diff]);
}
