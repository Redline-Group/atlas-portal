import { useUrlState, urlEnum } from "../hooks/useUrlState";

export type AtlasSubset = "all" | "merged" | "changed" | "selected";

const subsetCodec = urlEnum<AtlasSubset>("all", ["all", "merged", "changed", "selected"] as const);

// Shared URL state for atlas subset filters. Preview uses `subset=changed`
// and `subset=merged` (every doc minus the ones it removes); the selection, on
// live and in preview, uses `subset=selected`. One param, so picking one view
// replaces the other and the selection itself stays.
export function useAtlasSubset() {
  return useUrlState("subset", subsetCodec);
}
