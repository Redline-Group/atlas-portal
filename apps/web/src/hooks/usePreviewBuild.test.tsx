// @vitest-environment jsdom
// A local folder's stream stays open after `ready`: a save that changes the
// bundle reloads the page, one that does not build leaves the last good version
// on screen, and a PR preview's stream still closes on its first `ready`.

import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { act, cleanup, renderHook } from "@testing-library/react";
import { installMockEventSource, MockEventSource } from "../test/mocks";

const reload = vi.hoisted(() => vi.fn());
vi.mock("../lib/reloadPage", () => ({ reloadPage: reload }));

import { usePreviewBuild } from "./usePreviewBuild";

const LOCAL = "local:0123456789abcdef";
let restore: () => void;
beforeEach(() => {
  reload.mockClear();
  restore = installMockEventSource();
});
afterEach(() => {
  cleanup();
  restore();
});

const open = (id: string) => {
  const { result } = renderHook(() => usePreviewBuild(id));
  const es = MockEventSource.last();
  return { result, es, emit: (ev: Record<string, unknown>) => act(() => es.emit("preview", ev)) };
};

describe("usePreviewBuild on a local folder", () => {
  it("reloads when a save changes the bundle, and not when it is the same one", () => {
    const { es, emit, result } = open(LOCAL);
    emit({ phase: "ready", sha: "one" });
    expect(es.closed).toBe(false);
    emit({ phase: "building" });
    emit({ phase: "ready", sha: "one" });
    expect(reload).not.toHaveBeenCalled();
    expect(result.current).toMatchObject({ phase: "ready", sha: "one" });
    emit({ phase: "ready", sha: "two" });
    expect(reload).toHaveBeenCalledOnce();
  });

  it("keeps the last good version when a save does not build, until one does", () => {
    const { emit, result } = open(LOCAL);
    emit({ phase: "ready", sha: "one" });
    emit({ phase: "failed", code: "build-failed", message: "bad heading" });
    expect(result.current).toEqual({ phase: "ready", sha: "one", code: null, message: "bad heading" });
    emit({ phase: "ready", sha: "one" });
    expect(result.current.message).toBeNull();
  });

  it("recovers from a first build that failed", () => {
    const { emit, result, es } = open(LOCAL);
    emit({ phase: "failed", code: "build-failed", message: "bad heading" });
    expect(result.current).toMatchObject({ phase: "failed", message: "bad heading" });
    expect(es.closed).toBe(false);
    emit({ phase: "ready", sha: "one" });
    expect(result.current).toEqual({ phase: "ready", sha: "one", code: null, message: null });
    expect(reload).not.toHaveBeenCalled();
  });

  it("stops asking about a folder the server does not know", () => {
    const { emit, es } = open(LOCAL);
    emit({ phase: "failed", code: "folder-unknown" });
    expect(es.closed).toBe(true);
  });
});

it("closes a PR preview's stream on ready", () => {
  const { emit, es } = open("pull-88");
  emit({ phase: "ready", sha: "one" });
  expect(es.closed).toBe(true);
});
