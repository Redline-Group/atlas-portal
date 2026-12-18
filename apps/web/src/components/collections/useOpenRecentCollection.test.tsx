// @vitest-environment jsdom
import { describe, it, expect, afterEach, vi } from "vitest";
import { renderHook, cleanup } from "@testing-library/react";

const mocks = vi.hoisted(() => ({
  navigate: vi.fn(),
  getCollection: vi.fn(),
  openOwn: vi.fn(),
  openInReader: vi.fn(),
  loadShared: vi.fn(),
  applyShared: vi.fn(),
  forget: vi.fn(),
  preview: null as { id: string; sha: string } | null,
}));
const sel = { replace: vi.fn(), setActiveCollectionId: vi.fn(), setActiveCollectionName: vi.fn() };

vi.mock("wouter", () => ({ useLocation: () => ["/atlas", mocks.navigate] }));
vi.mock("../../lib/selection", () => ({ useSelection: () => sel }));
vi.mock("../../lib/dataSource", () => ({ useDataSource: () => ({ preview: mocks.preview }) }));
vi.mock("../../lib/collectionsApi", () => ({ getCollection: mocks.getCollection }));
vi.mock("../../lib/recentCollections", () => ({ forgetRecentCollection: mocks.forget }));
vi.mock("../../hooks/useOpenConversationCollection", () => ({ openInReader: mocks.openInReader }));
vi.mock("../../lib/analytics", () => ({ track: vi.fn() }));
vi.mock("./openShared", () => ({ loadShared: mocks.loadShared, applyShared: mocks.applyShared }));
vi.mock("./useOpenOwnCollection", () => ({ useOpenOwnCollection: () => mocks.openOwn }));

import { replaceSelectionPrompt, useOpenRecentCollection } from "./useOpenRecentCollection";

const pick = (unsaved: boolean) => renderHook(() => useOpenRecentCollection(unsaved)).result.current;

afterEach(() => {
  cleanup();
  vi.clearAllMocks();
  vi.restoreAllMocks();
  mocks.preview = null;
});

describe("useOpenRecentCollection", () => {
  it("asks first when the selection is unsaved, and opens nothing on cancel", async () => {
    const confirm = vi.spyOn(window, "confirm").mockReturnValue(false);
    await pick(true)({ id: "c1", name: "Trip", kind: "own" });
    expect(confirm).toHaveBeenCalledWith(replaceSelectionPrompt("Trip"));
    expect(mocks.getCollection).not.toHaveBeenCalled();
  });

  it("does not ask when the selection is saved, and opens an own collection like the collections page", async () => {
    const confirm = vi.spyOn(window, "confirm");
    const c = { id: "c1", name: "Trip", ids: ["a"] };
    mocks.getCollection.mockResolvedValue(c);
    await pick(false)({ id: "c1", name: "Trip", kind: "agent" });
    expect(confirm).not.toHaveBeenCalled();
    expect(mocks.openOwn).toHaveBeenCalledWith(c);
  });

  it("opens a shared collection with the shared read for the preview the viewer is in", async () => {
    mocks.preview = { id: "pull-9", sha: "abc" };
    const read = { id: "s1", name: null, ids: ["a"], hiddenCount: 1 };
    mocks.loadShared.mockResolvedValue(read);
    await pick(false)({ id: "s1", name: "Shared collection", kind: "shared" });
    expect(mocks.loadShared).toHaveBeenCalledWith("s1", "abc");
    expect(mocks.applyShared).toHaveBeenCalledWith(sel, "s1", read);
    expect(mocks.navigate).toHaveBeenCalledWith("/atlas?subset=selected");
  });

  it("opens a conversation collection with the conversation opener", async () => {
    mocks.openInReader.mockResolvedValue(undefined);
    await pick(false)({ id: "conv1", name: "Chat", kind: "conversation" });
    expect(mocks.openInReader).toHaveBeenCalledWith("conv1", sel, mocks.navigate);
  });

  it("forgets a recent that no longer opens", async () => {
    mocks.getCollection.mockRejectedValue(new Error("404"));
    await pick(false)({ id: "gone", name: "Gone", kind: "own" });
    expect(mocks.forget).toHaveBeenCalledWith("gone");
  });
});
