// @vitest-environment jsdom
import { describe, it, expect, vi, afterEach } from "vitest";
import { renderHook, cleanup } from "@testing-library/react";
import type { LoadedData } from "@/lib/atlasHelpers";

let merged = false;
vi.mock("../../lib/previewView", () => ({ usePreviewView: () => ({ merged, setOnlyChanged: () => {} }) }));
vi.mock("../../lib/previewDiff", () => ({
  usePreviewDiff: () => ({ added: new Set(["n"]), changed: new Set(["e"]), removed: new Set(["r"]) }),
}));

import { useMergedHidesRemoved } from "./PreviewMergedRemoved";

const data = (ids: string[], complete = true) =>
  ({ complete, atlas: { docs: Object.fromEntries(ids.map((id) => [id, { id }])) } }) as unknown as LoadedData;
const hides = (id: string, d: LoadedData) => renderHook(() => useMergedHidesRemoved(id, d)).result.current;

afterEach(() => {
  cleanup();
  merged = false;
});

describe("useMergedHidesRemoved", () => {
  it("is true for a change the tree view left out of the loaded bundle", () => {
    merged = true;
    expect(hides("r", data(["n", "e"]))).toBe(true);
    expect(hides("e", data(["n"]))).toBe(true);
  });

  it("is false for a doc the bundle holds, an unknown id, or a bundle still loading", () => {
    merged = true;
    expect(hides("e", data(["n", "e"]))).toBe(false);
    expect(hides("zzz", data([]))).toBe(false);
    expect(hides("r", data([], false))).toBe(false);
  });

  it("is false outside the tree view", () => {
    expect(hides("r", data([]))).toBe(false);
  });
});
