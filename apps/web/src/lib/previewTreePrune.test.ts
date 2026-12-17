import { describe, expect, it } from "vitest";
import { pruneHidden, shownRemoved } from "./previewTreePrune";
import type { RemovedDoc } from "@/lib/previewPatch";
import type { AtlasBundle } from "./docs";
import type { AtlasNode } from "@/types";

const node = (id: string, parentId: string | null): AtlasNode => ({
  id, doc_no: `A.${id}`, title: id, type: "Core", depth: 1, parentId, content: "", order: 0, addressRefs: [],
});

function bundle(nodes: AtlasNode[]): AtlasBundle {
  const byParent = new Map<string | null, AtlasNode[]>();
  for (const n of nodes) byParent.set(n.parentId, [...(byParent.get(n.parentId) ?? []), n]);
  return { docs: Object.fromEntries(nodes.map((n) => [n.id, n])), byParent, docNoToId: new Map(), atlasCommit: null };
}

// root ─ edited ─ kept
//      └ new ─ newChild
const b = bundle([node("root", null), node("edited", "root"), node("kept", "edited"), node("new", "root"), node("newChild", "new")]);

describe("pruneHidden", () => {
  it("is the same bundle when nothing it holds is hidden", () => {
    expect(pruneHidden(b, new Set())).toBe(b);
    expect(pruneHidden(b, new Set(["elsewhere"]))).toBe(b);
  });

  it("drops a hidden subtree whole", () => {
    const out = pruneHidden(b, new Set(["new", "newChild"]));
    expect(out.docs.new).toBeUndefined();
    expect(out.docs.newChild).toBeUndefined();
    expect(out.byParent.get("root")!.map((n) => n.id)).toEqual(["edited"]);
    expect(out.byParent.has("new")).toBe(false);
  });

  it("keeps a hidden doc that still has a shown descendant", () => {
    const out = pruneHidden(b, new Set(["edited"]));
    expect(out.docs.edited).toBeDefined();
    expect(out.byParent.get("edited")!.map((n) => n.id)).toEqual(["kept"]);
  });

  it("leaves the original alone and returns the same result for the same hidden set", () => {
    const out = pruneHidden(b, new Set(["newChild"]));
    expect(b.docs.newChild).toBeDefined();
    expect(pruneHidden(b, new Set(["newChild"]))).toBe(out);
  });
});

describe("shownRemoved", () => {
  const removed = [{ id: "x1" }, { id: "x2" }] as unknown as RemovedDoc[];

  it("is the same array for the same shown ids, so the tree and reader share one bundle", () => {
    const first = shownRemoved(removed, new Set(["x2"]));
    expect(first?.map((d) => d.id)).toEqual(["x1"]);
    expect(shownRemoved(removed, new Set(["x2", "elsewhere"]))).toBe(first);
  });

  it("is a new array when the shown ids change", () => {
    const one = shownRemoved(removed, new Set(["x2"]));
    expect(shownRemoved(removed, new Set())).not.toBe(one);
  });
});
