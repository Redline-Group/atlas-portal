import { describe, it, expect } from "vitest";
import { isSelectionUnsaved, treeFilterLabel, treeFilterMode, type TreeFilterState } from "./treeFilterView";

const live = (over: Partial<TreeFilterState> = {}): TreeFilterState => ({ selectedOnly: false, collectionName: null, preview: null, ...over });
const inPreview = (p: Partial<NonNullable<TreeFilterState["preview"]>>, over: Partial<TreeFilterState> = {}) =>
  live({ preview: { merged: false, onlyChanged: false, changeFilters: [], ...p }, ...over });

describe("treeFilterLabel", () => {
  it("reads All with nothing narrowing the tree, live or preview", () => {
    expect(treeFilterLabel(live())).toBe("All");
    expect(treeFilterLabel(inPreview({}))).toBe("All");
    expect(treeFilterMode(live())).toBe("all");
  });

  it("reads Selected in the selected view with no collection open", () => {
    expect(treeFilterLabel(live({ selectedOnly: true }))).toBe("Selected");
    expect(treeFilterMode(inPreview({}, { selectedOnly: true }))).toBe("selection");
  });

  it("reads the collection's name, the shared placeholder included", () => {
    expect(treeFilterLabel(live({ selectedOnly: true, collectionName: "Trip" }))).toBe("Trip");
    expect(treeFilterLabel(inPreview({}, { selectedOnly: true, collectionName: "Shared collection" }))).toBe("Shared collection");
  });

  it("an open collection outside the selected view does not name the button", () => {
    expect(treeFilterLabel(live({ collectionName: "Trip" }))).toBe("All");
  });

  it("uses the preview's labels for a change filter", () => {
    expect(treeFilterLabel(inPreview({ onlyChanged: true }))).toBe("Changed only");
    expect(treeFilterLabel(inPreview({ merged: true }))).toBe("Atlas Post-Edit");
    expect(treeFilterMode(inPreview({ merged: true }))).toBe("preview");
  });
});

describe("isSelectionUnsaved", () => {
  const ids = new Set(["a", "b"]);
  const base = { ids, activeCollectionId: null, activeCollectionName: null, baselineIds: null };

  it("an empty selection is never unsaved", () => {
    expect(isSelectionUnsaved({ ...base, ids: new Set() })).toBe(false);
  });

  it("a selection with no collection open is unsaved", () => {
    expect(isSelectionUnsaved(base)).toBe(true);
  });

  it("a shared or conversation collection that still claims its name is unchanged", () => {
    expect(isSelectionUnsaved({ ...base, activeCollectionName: "Shared collection" })).toBe(false);
  });

  it("an owned collection is compared with its saved ids, and an unknown baseline asks", () => {
    const own = { ...base, activeCollectionId: "c1", activeCollectionName: "Trip" };
    expect(isSelectionUnsaved({ ...own, baselineIds: ["b", "a"] })).toBe(false);
    expect(isSelectionUnsaved({ ...own, baselineIds: ["a"] })).toBe(true);
    expect(isSelectionUnsaved({ ...own, baselineIds: ["a", "c"] })).toBe(true);
    expect(isSelectionUnsaved(own)).toBe(true);
  });
});
