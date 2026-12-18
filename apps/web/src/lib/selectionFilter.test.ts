// @vitest-environment jsdom
import { describe, it, expect, afterEach, vi } from "vitest";
import { renderHook, cleanup } from "@testing-library/react";

let selectedOnly = false;
let ids = new Set<string>();
let activeCollectionName: string | null = null;

vi.mock("./selection", () => ({
  useSelection: () => ({ selectedOnly, ids, activeCollectionName }),
}));

import { useSelectionSet } from "./selectionFilter";

afterEach(() => {
  cleanup();
  selectedOnly = false;
  ids = new Set();
  activeCollectionName = null;
});

describe("useSelectionSet", () => {
  it("returns null (show everything) when selectedOnly is off, regardless of ids", () => {
    selectedOnly = false;
    ids = new Set(["a", "b"]);
    const { result } = renderHook(() => useSelectionSet());
    expect(result.current).toBeNull();
  });

  it("returns an empty set (show nothing) for an open collection this atlas holds none of", () => {
    selectedOnly = true;
    ids = new Set();
    activeCollectionName = "Shared collection";
    const { result } = renderHook(() => useSelectionSet());
    expect(result.current).toEqual(new Set());
  });

  it("returns null when selectedOnly is on but the selection is empty and no collection is open", () => {
    selectedOnly = true;
    ids = new Set();
    const { result } = renderHook(() => useSelectionSet());
    expect(result.current).toBeNull();
  });

  it("returns the id set when selectedOnly is on and non-empty", () => {
    selectedOnly = true;
    ids = new Set(["a", "b"]);
    const { result } = renderHook(() => useSelectionSet());
    expect(result.current).toEqual(new Set(["a", "b"]));
  });
});
