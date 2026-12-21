import { useDataSource } from "../lib/dataSource";
import { loadDocs } from "../lib/docs";
import { useLoaded } from "./useAtlasData";
import type { AtlasNode } from "@/types";

/** docs.json of the atlas the viewer is in (live, or the open preview); null until it loads. */
export function useCurrentDocs(): Record<string, AtlasNode> | null {
  const { base } = useDataSource();
  return useLoaded(() => loadDocs(base), { soft: true });
}
