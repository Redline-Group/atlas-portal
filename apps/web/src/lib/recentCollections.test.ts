// @vitest-environment jsdom
import { describe, it, expect, beforeEach, vi } from "vitest";
import { renderHook, act } from "@testing-library/react";
import { forgetRecentCollection, mergeRecentCollections, recordRecentCollection, useRecentCollections } from "./recentCollections";

const KEY = "redline-sky-atlas:recent-collections";
const stored = () => JSON.parse(localStorage.getItem(KEY) ?? "null");

beforeEach(() => {
  localStorage.clear();
  forgetRecentCollection("none");
});

describe("mergeRecentCollections", () => {
  it("puts the newest first, dedupes by id and keeps two", () => {
    let list = mergeRecentCollections([], { id: "a", name: "A", kind: "own" });
    list = mergeRecentCollections(list, { id: "b", name: "B", kind: "shared" });
    list = mergeRecentCollections(list, { id: "a", name: "A2", kind: "own" });
    expect(list.map((e) => e.name)).toEqual(["A2", "B"]);
    list = mergeRecentCollections(list, { id: "c", name: "C", kind: "conversation" });
    expect(list.map((e) => e.id)).toEqual(["c", "a"]);
  });
});

describe("the recent-collections store", () => {
  it("records to localStorage and publishes to the hook", () => {
    const { result } = renderHook(() => useRecentCollections());
    act(() => recordRecentCollection({ id: "a", name: "A", kind: "agent" }));
    expect(result.current).toEqual([{ id: "a", name: "A", kind: "agent" }]);
    expect(stored()).toEqual([{ id: "a", name: "A", kind: "agent" }]);
    act(() => forgetRecentCollection("a"));
    expect(result.current).toEqual([]);
  });

  it("ignores malformed entries in storage", () => {
    localStorage.setItem(KEY, JSON.stringify([{ id: "a", name: "A", kind: "bogus" }, { id: "b", name: "B", kind: "own" }, 3]));
    recordRecentCollection({ id: "c", name: "C", kind: "own" });
    expect(stored().map((e: { id: string }) => e.id)).toEqual(["c", "b"]);
  });

  it("survives storage that throws", () => {
    const spy = vi.spyOn(Storage.prototype, "setItem").mockImplementation(() => {
      throw new Error("quota");
    });
    expect(() => recordRecentCollection({ id: "a", name: "A", kind: "own" })).not.toThrow();
    spy.mockRestore();
  });

  it("follows another tab's write", () => {
    const { result } = renderHook(() => useRecentCollections());
    localStorage.setItem(KEY, JSON.stringify([{ id: "x", name: "X", kind: "shared" }]));
    act(() => window.dispatchEvent(new StorageEvent("storage", { key: KEY })));
    expect(result.current.map((e) => e.id)).toEqual(["x"]);
  });
});
