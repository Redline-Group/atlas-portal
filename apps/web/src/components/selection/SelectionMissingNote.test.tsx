// @vitest-environment jsdom
import { describe, it, expect, afterEach, vi } from "vitest";
import "@testing-library/jest-dom/vitest";
import { render, screen, cleanup } from "@testing-library/react";
import type { AtlasNode } from "@/types";

const mocks = vi.hoisted(() => ({
  ids: new Set<string>(),
  selectedOnly: true,
  hidden: 0,
  docs: null as Record<string, AtlasNode> | null,
}));

vi.mock("../../lib/selection", () => ({
  useSelection: () => ({ ids: mocks.ids, selectedOnly: mocks.selectedOnly, activeCollectionHiddenCount: mocks.hidden }),
}));
vi.mock("../../hooks/useCurrentDocs", () => ({ useCurrentDocs: () => mocks.docs }));

import { SelectionMissingNote } from "./SelectionMissingNote";

const DOCS = { a: { id: "a" } as AtlasNode };

afterEach(() => {
  cleanup();
  mocks.ids = new Set();
  mocks.selectedOnly = true;
  mocks.hidden = 0;
  mocks.docs = null;
});

describe("SelectionMissingNote", () => {
  it("counts selected ids this atlas lacks plus the ones the shared read left out", () => {
    mocks.ids = new Set(["a", "gone"]);
    mocks.docs = DOCS;
    mocks.hidden = 2;
    render(<SelectionMissingNote />);
    expect(screen.getByText("3 documents are not in this atlas.")).toBeInTheDocument();
  });

  it("counts a shared collection whose ids this atlas lacks entirely", () => {
    mocks.hidden = 5;
    mocks.docs = DOCS;
    render(<SelectionMissingNote />);
    expect(screen.getByText("5 documents are not in this atlas.")).toBeInTheDocument();
  });

  it("says nothing outside the selected-only view or when every id is here", () => {
    mocks.ids = new Set(["a", "gone"]);
    mocks.docs = DOCS;
    mocks.selectedOnly = false;
    const { container } = render(<SelectionMissingNote />);
    expect(container).toBeEmptyDOMElement();
    cleanup();
    mocks.selectedOnly = true;
    mocks.ids = new Set(["a"]);
    expect(render(<SelectionMissingNote />).container).toBeEmptyDOMElement();
  });
});
