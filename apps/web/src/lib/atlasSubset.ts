import { useUrlState, urlEnum } from "../hooks/useUrlState";

export type AtlasSubset = "all" | "merged" | "changed" | "selected";

const subsetCodec = urlEnum<AtlasSubset>("all", ["all", "merged", "changed", "selected"] as const);

// Shared URL state for atlas subset filters. Preview uses `subset=changed`
// and `subset=merged` (every doc minus the ones it removes); live selection
// uses `subset=selected`. Keeping one general param leaves room for selection
// in preview without minting another URL shape.
export function useAtlasSubset() {
  return useUrlState("subset", subsetCodec);
}
