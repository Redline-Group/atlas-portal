import { describe, expect, it } from "vitest";
import { withRemovedDocs } from "./previewRemoved";
import { flattenTree } from "@/lib/atlasHelpers";
import { visibleTreeRows } from "./treeRows";
import type { AtlasBundle } from "./docs";
import type { AtlasNode } from "@/types";
import type { RemovedDoc } from "@/lib/previewPatch";

const node = (id: string, parentId: string | null, order: number): AtlasNode => ({
  id, doc_no: `A.${id}`, title: id, type: "Core", depth: parentId ? 2 : 1, parentId, content: "", order, addressRefs: [],
});
const gone = (id: string, parentId: string | null, after: string | null): RemovedDoc => ({
  id, doc_no: `A.${id}`, title: id, content: `body ${id}`, parentId, after, depth: 2,
});

function bundle(nodes: AtlasNode[]): AtlasBundle {
  const byParent = new Map<string | null, AtlasNode[]>();
  for (const n of nodes) byParent.set(n.parentId, [...(byParent.get(n.parentId) ?? []), n]);
  return { docs: Object.fromEntries(nodes.map((n) => [n.id, n])), byParent, docNoToId: new Map(nodes.map((n) => [n.doc_no, n.id])), atlasCommit: null };
}

describe("withRemovedDocs", () => {
  const b = bundle([node("p", null, 0), node("a", "p", 1), node("d", "p", 4)]);

  it("is the same bundle when nothing was removed", () => {
    expect(withRemovedDocs(b, [])).toBe(b);
    expect(withRemovedDocs(b, undefined)).toBe(b);
  });

  it("puts each removed doc after its anchor, in order, without touching the original", () => {
    const out = withRemovedDocs(b, [gone("b", "p", "a"), gone("c", "p", "b")]);
    expect(out.byParent.get("p")!.map((n) => n.id)).toEqual(["a", "b", "c", "d"]);
    expect(out.docs.c.content).toBe("body c");
    expect(b.byParent.get("p")!.map((n) => n.id)).toEqual(["a", "d"]);
    expect(b.docs.c).toBeUndefined();
  });

  it("puts a removed first child first, and nests a removed subtree under its removed parent", () => {
    const out = withRemovedDocs(b, [gone("x", "p", null), gone("y", "x", null)]);
    expect(out.byParent.get("p")![0].id).toBe("x");
    expect(out.byParent.get("x")!.map((n) => n.id)).toEqual(["y"]);
  });

  it("places a removed child listed before its removed parent once the parent is in", () => {
    const out = withRemovedDocs(b, [gone("y", "x", null), gone("x", "p", "a")]);
    expect(out.byParent.get("p")!.map((n) => n.id)).toEqual(["a", "x", "d"]);
    expect(out.byParent.get("x")!.map((n) => n.id)).toEqual(["y"]);
  });

  it("falls back to doc-number order, not the top, when the anchor is missing", () => {
    const out = withRemovedDocs(b, [{ ...gone("c", "p", "not-loaded"), doc_no: "A.c" }]);
    expect(out.byParent.get("p")!.map((n) => n.id)).toEqual(["a", "c", "d"]);
  });

  it("leaves out a removed doc whose parent is not loaded, and never touches doc-number lookups", () => {
    const out = withRemovedDocs(b, [gone("z", "deep-parent", null), gone("b", "p", "a")]);
    expect(out.docs.z).toBeUndefined();
    expect(out.docNoToId.has("A.b")).toBe(false);
  });

  it("marks each removed doc, so shared lookups follow where it was placed", () => {
    const out = withRemovedDocs(b, [gone("x", "p", "a")]);
    expect(out.docs.x.removed).toBe(true);
    expect(out.docs.a.removed).toBeUndefined();
  });

  it("sorts a removed doc after its anchor's children, not between the anchor and them", () => {
    const withKids = bundle([node("p", null, 0), node("a", "p", 1), node("a1", "a", 2), node("a2", "a", 3), node("d", "p", 4)]);
    const out = withRemovedDocs(withKids, [gone("b", "p", "a")]);
    const byOrder = Object.values(out.docs).sort((x, y) => x.order - y.order).map((n) => n.id);
    expect(byOrder.indexOf("b")).toBeGreaterThan(byOrder.indexOf("a2"));
    expect(byOrder.indexOf("b")).toBeLessThan(byOrder.indexOf("d"));
  });

  it("nests a removed doc at its placed depth when its parent was renumbered deeper", () => {
    // Base: P.1 (eth) > P.1.1 (mint), P.1.2 (burn), P.1.3 (swap). Head moves eth to P.2.1; burn is removed.
    const at = (id: string, doc_no: string, parentId: string | null, order: number): AtlasNode => ({ ...node(id, parentId, order), doc_no });
    const head = bundle([at("p", "A.1", null, 0), at("eth", "A.1.2.1", "p", 1), at("mint", "A.1.2.1.1", "eth", 2), at("swap", "A.1.2.1.2", "eth", 3)]);
    const out = withRemovedDocs(head, [{ ...gone("burn", "eth", "mint"), doc_no: "A.1.1.2" }]);
    const rows = flattenTree(out.byParent).map((e) => [e.node.id, e.depth]);
    expect(rows).toEqual([["p", 1], ["eth", 3], ["mint", 4], ["burn", 4], ["swap", 4]]);
    const expanded = new Set(["p", "eth"]);
    const sidebar = (sel: Set<string> | null) => visibleTreeRows(out, expanded, null, sel).map((r) => [r.node.id, r.treeDepth]);
    expect(sidebar(null)).toEqual(rows);
    expect(sidebar(new Set(["eth", "burn"]))).toEqual([["eth", 3], ["burn", 4]]);
  });
});
