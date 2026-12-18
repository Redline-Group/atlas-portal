import { useCallback, useMemo } from "react";
import { collectSubtree, type LoadedData } from "@/lib/atlasHelpers";
import { useSelection } from "../../lib/selection";
import type { AtlasBundle } from "../../lib/docs";
import { subtreeLevels, type LevelCounts } from "../../lib/subtreeLevels";
import { useAtlasActions } from "./AtlasActionsContext";

export function useReaderLevels(atlas: AtlasBundle): Map<string, LevelCounts> | null {
  return useMemo(() => (atlas.partial ? null : subtreeLevels(atlas.byParent)), [atlas]);
}

// Memoized: a fresh object would re-render every memo'd CollapsibleNode on any parent render.
export function useReaderActions(
  data: LoadedData,
  toggle: (nodeId: string) => void,
  pendulum: (rootId: string, opts?: { reverse?: boolean }) => void,
) {
  const { navigate, splitNavigate } = useAtlasActions();
  const { selectSubtree } = useSelection();
  const handleSelectSubtree = useCallback((rootId: string) => {
    selectSubtree(collectSubtree(data.atlas.byParent, rootId));
  }, [selectSubtree, data]);
  const { docNoToId, docs } = data.atlas;
  const levels = useReaderLevels(data.atlas);
  return useMemo(
    () => ({ navigate, toggle, splitNavigate, pendulum, selectSubtree: handleSelectSubtree, docNoToId, docs, levels }),
    [navigate, toggle, splitNavigate, pendulum, handleSelectSubtree, docNoToId, docs, levels],
  );
}
