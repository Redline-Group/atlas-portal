import type { AtlasBundle } from "./docs";
import type { AtlasNode } from "@/types";

/** The bundle without the hidden documents. A hidden document that still has
 *  a shown descendant stays, so the tree keeps its shape. The same bundle when
 *  nothing is hidden. */
export function pruneHidden(bundle: AtlasBundle, hidden: ReadonlySet<string>): AtlasBundle {
  const present = [...hidden].filter((id) => bundle.docs[id]);
  if (!present.length) return bundle;
  // The tree and the reader each ask, and on every diff update: prune once per hidden set.
  const key = present.sort().join();
  const hit = pruned.get(bundle);
  if (hit?.key === key) return hit.out;
  const drop = droppedIds(bundle, hidden);
  const docs = { ...bundle.docs };
  for (const id of drop) delete docs[id];
  const byParent = new Map<string | null, AtlasNode[]>();
  for (const [parent, kids] of bundle.byParent) {
    if (parent && drop.has(parent)) continue;
    byParent.set(parent, kids.filter((k) => !drop.has(k.id)));
  }
  const out = { ...bundle, docs, byParent };
  pruned.set(bundle, { key, out });
  return out;
}

/** The hidden documents with no shown descendant, found from the roots down. */
function droppedIds(bundle: AtlasBundle, hidden: ReadonlySet<string>): Set<string> {
  const drop = new Set<string>();
  const visit = (id: string): boolean => {
    let shownBelow = false;
    for (const child of bundle.byParent.get(id) ?? []) if (visit(child.id)) shownBelow = true;
    if (shownBelow || !hidden.has(id)) return true;
    drop.add(id);
    return false;
  };
  for (const root of bundle.byParent.get(null) ?? []) visit(root.id);
  return drop;
}

const pruned = new WeakMap<AtlasBundle, { key: string; out: AtlasBundle }>();
