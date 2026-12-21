import type { AtlasNode } from "@/types";

/** How many of `ids` this atlas's docs lack; 0 until docs have loaded. */
export function countMissing(ids: Iterable<string>, docs: Record<string, AtlasNode> | null): number {
  if (!docs) return 0;
  let missing = 0;
  for (const id of ids) if (!docs[id]) missing++;
  return missing;
}

/** "1 document is not in this atlas." / "N documents are not in this atlas." */
export function missingDocsText(count: number): string {
  return count === 1 ? "1 document is not in this atlas." : `${count} documents are not in this atlas.`;
}
