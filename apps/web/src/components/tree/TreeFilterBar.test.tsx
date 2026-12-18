// @vitest-environment jsdom
// The bar above the tree on live: the Filter button, the "N selected" chip, save,
// the collections icon, and the Filter menu's All radio and Collections section.
import { describe, it, expect, afterEach, beforeEach, vi } from "vitest";
import "@testing-library/jest-dom/vitest";
import { render, screen, cleanup, fireEvent, waitFor, act } from "@testing-library/react";
import { Router } from "wouter";

const mocks = vi.hoisted(() => ({
  usersEnabled: vi.fn(() => true),
  track: vi.fn(),
  user: null as unknown,
  takeResumeSave: vi.fn(() => false),
  getCollection: vi.fn(),
  docs: null as Record<string, unknown> | null,
}));
vi.mock("../../hooks/useCurrentDocs", () => ({ useCurrentDocs: () => mocks.docs }));
vi.mock("../../lib/usersEnabled", () => ({ usersEnabled: mocks.usersEnabled }));
vi.mock("../../lib/analytics", () => ({ track: mocks.track }));
vi.mock("../chat/auth", () => ({ useAuth: () => ({ user: mocks.user }) }));
vi.mock("../../lib/authReturn", () => ({ takeResumeSave: mocks.takeResumeSave }));
vi.mock("../../lib/collectionsApi", async (orig) => ({
  ...(await orig<typeof import("../../lib/collectionsApi")>()),
  getCollection: mocks.getCollection,
  getSharedCollection: () => Promise.reject(new Error("offline")),
}));
vi.mock("../selection/SaveCollectionModal", () => ({ SaveCollectionModal: () => <div data-testid="save-modal" /> }));
vi.mock("../selection/SelectionMissingNote", () => ({ SelectionMissingNote: () => null }));

import { TreeFilterBar } from "./TreeFilterBar";
import { SelectionProvider, useSelection } from "../../lib/selection";
import { STORAGE_KEY } from "../../lib/selectionStore";
import { recordRecentCollection } from "../../lib/recentCollections";

HTMLElement.prototype.showPopover ??= function (this: HTMLElement) {
  this.removeAttribute("popover");
};

let sel: ReturnType<typeof useSelection>;
function Probe() {
  sel = useSelection();
  return null;
}

function renderBar(path = "/atlas", ids: string[] = [], base = "") {
  localStorage.setItem(STORAGE_KEY, JSON.stringify({ v: 1, ids }));
  window.history.replaceState(null, "", base + path);
  return render(
    <Router base={base}>
      <SelectionProvider>
        <Probe />
        <TreeFilterBar />
      </SelectionProvider>
    </Router>,
  );
}

const trigger = () => screen.getByTitle(/^Filter/);
const openMenu = () => fireEvent.click(trigger());
const subset = () => new URLSearchParams(window.location.search).get("subset");
const chip = () => screen.queryByLabelText(/selected: open the Filter menu$/);
const selectionRow = () => screen.getByLabelText(/^Selected/, { selector: "input" }).closest("label")!;
const shownTotal = (label: HTMLElement) => {
  const shown = label.querySelector("[data-filter-shown]")!;
  return `${shown.textContent} ${shown.parentElement?.lastChild?.textContent}`;
};

beforeEach(() => localStorage.clear());
afterEach(() => {
  cleanup();
  vi.clearAllMocks();
  mocks.usersEnabled.mockReturnValue(true);
  mocks.takeResumeSave.mockReturnValue(false);
  mocks.user = null;
  mocks.docs = null;
  window.history.replaceState(null, "", "/");
});

describe("TreeFilterBar label", () => {
  it("reads All in the All view", () => {
    renderBar();
    expect(trigger().textContent).toContain("All");
  });

  it("reads Selected in the selected view, with no × beside the Filter button", () => {
    renderBar("/atlas?subset=selected", ["a", "b"]);
    expect(trigger().textContent).toContain("Selected");
    expect(trigger().textContent).toContain("· 2");
    expect(trigger().nextElementSibling?.tagName).not.toBe("BUTTON");
    const clears = screen.getAllByLabelText(/^Clear/);
    expect(clears).toHaveLength(1);
    expect(clears[0].closest("[data-selection-chip]")).not.toBeNull();
  });

  it("reads the open collection's name; the All radio returns to All and keeps the selection", async () => {
    renderBar("/atlas?subset=selected", ["a"]);
    act(() => sel.setActiveCollectionName("Trip", 0, "c1"));
    expect(trigger().textContent).toContain("Trip");
    openMenu();
    fireEvent.click(screen.getByLabelText("All", { selector: "input" }));
    await waitFor(() => expect(subset()).not.toBe("selected"));
    expect(sel.ids.size).toBe(1);
    expect(trigger().textContent).toContain("All");
  });
});

describe("TreeFilterBar selection chip", () => {
  it("shows only with a selection, whether or not users are on", () => {
    renderBar();
    expect(chip()).toBeNull();
    cleanup();
    mocks.usersEnabled.mockReturnValue(false);
    renderBar("/atlas", ["a", "b"]);
    expect(chip()?.textContent).toBe("2 selected");
    expect(chip()).toHaveAccessibleName("2 selected: open the Filter menu");
  });

  it("opens the Filter menu", () => {
    renderBar("/atlas", ["a"]);
    expect(trigger()).toHaveAttribute("aria-expanded", "false");
    fireEvent.click(chip()!);
    expect(trigger()).toHaveAttribute("aria-expanded", "true");
    expect(screen.getByText("Collections").tagName).toBe("LEGEND");
  });

  it("marks the menu as opened from the chip, so the selection's row flashes; the Filter button does not", () => {
    renderBar("/atlas", ["a"]);
    fireEvent.click(chip()!);
    const menu = () => document.querySelector("[data-tree-filter-menu]")!;
    expect(menu()).toHaveAttribute("data-opened-from", "chip");
    expect(menu().querySelector("[data-current-selection-row]")).not.toBeNull();
    openMenu();
    openMenu();
    expect(menu()).toHaveAttribute("data-opened-from", "button");
  });

  it("its × empties the selection and leaves the selected view", async () => {
    renderBar("/atlas?subset=selected", ["a", "b"]);
    fireEvent.click(screen.getByLabelText("Clear selection"));
    await waitFor(() => expect(sel.ids.size).toBe(0));
    expect(subset()).not.toBe("selected");
    expect(chip()).toBeNull();
    expect(trigger().textContent).toContain("All");
  });
});

describe("TreeFilterBar menu on live", () => {
  it("shows the All radio and the Collections section, and no preview section", () => {
    renderBar();
    openMenu();
    expect(screen.getByLabelText("All", { selector: "input" })).toBeChecked();
    expect(screen.getByText("Collections").tagName).toBe("LEGEND");
    expect(screen.queryByText("Presets")).toBeNull();
    expect(screen.queryByText(/Change kind/i)).toBeNull();
  });

  it("disables Selected at 0 and offers no × there", () => {
    renderBar();
    openMenu();
    expect(screen.getByLabelText(/^Selected/, { selector: "input" })).toBeDisabled();
    expect(screen.queryByLabelText("Clear selection")).toBeNull();
  });

  it("Selected switches to the selected view; its × empties the selection", async () => {
    renderBar("/atlas", ["a", "b"]);
    openMenu();
    const row = screen.getByLabelText(/^Selected/, { selector: "input" });
    expect(shownTotal(selectionRow())).toBe("(2) 2");
    fireEvent.click(row);
    await waitFor(() => expect(subset()).toBe("selected"));
    expect(row).toBeChecked();
    fireEvent.click(screen.getAllByLabelText("Clear selection").at(-1)!);
    await waitFor(() => expect(sel.ids.size).toBe(0));
  });

  it.each([
    ["/atlas", "All"],
    ["/atlas?subset=selected", "Selected"],
  ])("counts Selected as (visible) total in %s, leaving out ids this atlas lacks", (path) => {
    renderBar(path, ["a", "b", "gone"]);
    openMenu();
    expect(shownTotal(selectionRow())).toBe("(3) 3");
    cleanup();
    mocks.docs = { a: {}, b: {} };
    renderBar(path, ["a", "b", "gone"]);
    openMenu();
    expect(shownTotal(selectionRow())).toBe("(2) 2");
  });

  it("lists the recent collections and checks the open one", () => {
    recordRecentCollection({ id: "c1", name: "Trip", kind: "own" });
    recordRecentCollection({ id: "c2", name: "Fees", kind: "shared" });
    renderBar("/atlas?subset=selected", ["a"]);
    act(() => sel.setActiveCollectionName("Trip", 0, "c1"));
    openMenu();
    const radios = screen.getAllByRole("radio").filter((r) => r.getAttribute("name") === "tree-collections");
    expect(radios.map((r) => r.closest("label")?.textContent)).toEqual(["Selected(1)1", "Fees", "Trip"]);
    expect(screen.getByLabelText("Trip", { selector: "input" })).toBeChecked();
    expect(screen.getByLabelText(/^Selected/, { selector: "input" })).not.toBeChecked();
  });

  it("picking a recent asks first when the selection is unsaved", () => {
    recordRecentCollection({ id: "s1", name: "Fees", kind: "shared" });
    const confirm = vi.spyOn(window, "confirm").mockReturnValue(false);
    renderBar("/atlas", ["a"]);
    openMenu();
    fireEvent.click(screen.getByLabelText("Fees", { selector: "input" }));
    expect(confirm).toHaveBeenCalledWith("Replace your unsaved selection with “Fees”?");
    confirm.mockRestore();
  });

  it("picking a recent does not ask when nothing is selected, or when the open shared collection is unchanged", async () => {
    recordRecentCollection({ id: "s1", name: "Fees", kind: "shared" });
    const fetch = vi.spyOn(globalThis, "fetch").mockRejectedValue(new Error("offline"));
    const confirm = vi.spyOn(window, "confirm");
    renderBar();
    openMenu();
    fireEvent.click(screen.getByLabelText("Fees", { selector: "input" }));
    cleanup();
    renderBar("/atlas?subset=selected", ["a"]);
    act(() => sel.setActiveCollectionName("Shared collection", 0, "s2"));
    openMenu();
    fireEvent.click(screen.getByLabelText("Fees", { selector: "input" }));
    expect(confirm).not.toHaveBeenCalled();
    await waitFor(() => expect(fetch).toHaveBeenCalled());
    fetch.mockRestore();
    confirm.mockRestore();
  });

  it.each([
    [["a"], false],
    [["a", "b"], true],
  ])("an open own collection asks first only when it differs from its saved ids (%j saved)", async (saved, asks) => {
    recordRecentCollection({ id: "s1", name: "Fees", kind: "shared" });
    mocks.getCollection.mockResolvedValue({ id: "c1", name: "Trip", ids: saved, updatedAt: "" });
    vi.spyOn(globalThis, "fetch").mockRejectedValue(new Error("offline"));
    const confirm = vi.spyOn(window, "confirm").mockReturnValue(false);
    renderBar("/atlas?subset=selected", ["a"]);
    act(() => {
      sel.setActiveCollectionId("c1");
      sel.setActiveCollectionName("Trip", 0, "c1");
    });
    openMenu();
    await waitFor(() => expect(mocks.getCollection).toHaveBeenCalledWith("c1"));
    await act(async () => {});
    fireEvent.click(screen.getByLabelText("Fees", { selector: "input" }));
    expect(confirm).toHaveBeenCalledTimes(asks ? 1 : 0);
    vi.restoreAllMocks();
  });

  it("the … link goes to the collections page under the router base", () => {
    renderBar("/atlas", [], "/preview/pull-9");
    openMenu();
    expect(screen.getByLabelText("All collections")).toHaveAttribute("href", "/preview/pull-9/collections");
  });

  it("hides the … link when users are off", () => {
    mocks.usersEnabled.mockReturnValue(false);
    renderBar();
    openMenu();
    expect(screen.queryByLabelText("All collections")).toBeNull();
  });
});

describe("TreeFilterBar visibility and actions", () => {
  it("hides off the reader route when nothing is selected, and shows once something is", () => {
    const { container } = renderBar("/");
    expect(container).toBeEmptyDOMElement();
    cleanup();
    renderBar("/", ["a"]);
    expect(trigger()).toBeInTheDocument();
  });

  it("shows save only with a selection, and the collections icon whenever users are on", () => {
    renderBar();
    expect(screen.queryByLabelText("Save as collection")).toBeNull();
    expect(screen.getByLabelText("Open collections")).toBeInTheDocument();
    cleanup();
    renderBar("/atlas", ["a"]);
    fireEvent.click(screen.getByLabelText("Save as collection"));
    expect(screen.getByTestId("save-modal")).toBeInTheDocument();
  });

  it("hides save and the collections icon when users are off", () => {
    mocks.usersEnabled.mockReturnValue(false);
    renderBar("/atlas", ["a"]);
    expect(screen.queryByLabelText("Save as collection")).toBeNull();
    expect(screen.queryByLabelText("Open collections")).toBeNull();
  });

  it("the collections icon goes to the collections page", () => {
    renderBar();
    fireEvent.click(screen.getByLabelText("Open collections"));
    expect(mocks.track).toHaveBeenCalledWith("collections_open_nav", {});
    expect(window.location.pathname).toBe("/collections");
  });

  it("reopens the save dialog after an OAuth round trip, and keeps the flag while signed out", () => {
    renderBar("/atlas", ["a"]);
    expect(mocks.takeResumeSave).not.toHaveBeenCalled();
    cleanup();
    mocks.user = { id: "u1" };
    mocks.takeResumeSave.mockReturnValue(true);
    renderBar("/atlas", ["a"]);
    expect(screen.getByTestId("save-modal")).toBeInTheDocument();
  });
});
