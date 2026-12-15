// @vitest-environment jsdom
import { describe, it, expect, vi, beforeEach } from "vitest";
import { renderHook } from "@testing-library/react";
import type { ReactNode } from "react";

const graph = vi.hoisted(() => ({
  index: null as Record<string, string[]> | null,
  warmGraph: vi.fn(async () => {}),
}));
vi.mock("../lib/graph", () => ({
  subscribeCitedBy: () => () => {},
  citedBySnapshot: () => graph.index,
  warmGraph: graph.warmGraph,
}));

async function load() {
  vi.resetModules();
  return (await import("./useCitedBy")).useCitedBy;
}

beforeEach(() => {
  graph.index = null;
  graph.warmGraph.mockClear();
});

describe("useCitedBy", () => {
  it("returns the citers from the index", async () => {
    graph.index = { target: ["a", "b"] };
    const useCitedBy = await load();
    expect(renderHook(() => useCitedBy("target")).result.current).toEqual(["a", "b"]);
    expect(graph.warmGraph).not.toHaveBeenCalled();
  });

  it("warms the graph once however many rows mount", async () => {
    const useCitedBy = await load();
    renderHook(() => useCitedBy("x"));
    renderHook(() => useCitedBy("y"));
    expect(graph.warmGraph).toHaveBeenCalledTimes(1);
  });

  it("shows nothing and loads nothing in preview", async () => {
    graph.index = { target: ["a"] };
    const useCitedBy = await load();
    // After resetModules: the hook reads this fresh copy of the context.
    const { DataSourceContext } = await import("../lib/dataSource");
    const wrapper = ({ children }: { children: ReactNode }) => (
      <DataSourceContext.Provider value={{ base: "/p/", preview: { pr: 1 } } as never}>{children}</DataSourceContext.Provider>
    );
    expect(renderHook(() => useCitedBy("target"), { wrapper }).result.current).toEqual([]);
    expect(graph.warmGraph).not.toHaveBeenCalled();
  });
});
