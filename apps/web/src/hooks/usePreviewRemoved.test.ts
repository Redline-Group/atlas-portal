// @vitest-environment jsdom
import { describe, it, expect, vi, afterEach } from "vitest";
import { renderHook, cleanup } from "@testing-library/react";
import type { AtlasBundle } from "../lib/docs";
import type { AtlasNode } from "@/types";
import type { RemovedDoc } from "@/lib/previewPatch";
import type { LoadedData } from "@/lib/atlasHelpers";

let merged = false;
const EMPTY_DIFF = { added: new Set(), changed: new Set(), renumbered: {}, retitled: {}, retyped: {}, reusedSlot: {}, identitySwap: {}, formerUuid: {} };
const removedDocs: RemovedDoc[] = [{ id: "r", doc_no: "A.r", title: "r", content: "", parentId: "p", after: "a", depth: 2 }];

vi.mock("../lib/previewView", () => ({ usePreviewView: () => ({ merged, changeFilters: [] }) }));
vi.mock("../lib/previewDiff", () => ({
  usePreviewDiff: () => ({ ...EMPTY_DIFF, removedDocs, removed: new Set(["r"]), pending: false }),
}));

import { useBundleWithRemoved, useDataWithRemoved } from "./usePreviewRemoved";

const node = (id: string, parentId: string | null, order: number): AtlasNode => ({
  id, doc_no: `A.${id}`, title: id, type: "Core", depth: parentId ? 2 : 1, parentId, content: "", order, addressRefs: [],
});
const nodes = [node("p", null, 0), node("a", "p", 1)];
const bundle: AtlasBundle = {
  docs: Object.fromEntries(nodes.map((n) => [n.id, n])),
  byParent: new Map<string | null, AtlasNode[]>([[null, [nodes[0]]], ["p", [nodes[1]]]]),
  docNoToId: new Map(nodes.map((n) => [n.doc_no, n.id])),
  atlasCommit: null,
};

afterEach(() => {
  cleanup();
  merged = false;
});

describe("usePreviewRemoved", () => {
  it("puts removed docs in place in the All view", () => {
    const { result } = renderHook(() => useBundleWithRemoved(bundle));
    expect(result.current?.docs.r).toBeDefined();
    expect(result.current?.byParent.get("p")?.map((n) => n.id)).toEqual(["a", "r"]);
  });

  it("leaves removed docs out of the tree and reader in the merged view", () => {
    merged = true;
    expect(renderHook(() => useBundleWithRemoved(bundle)).result.current).toBe(bundle);
    const data = { atlas: bundle, complete: true } as unknown as LoadedData;
    const out = renderHook(() => useDataWithRemoved(data)).result.current;
    expect(out).toBe(data);
    expect(out?.atlas.docs.r).toBeUndefined();
  });
});
