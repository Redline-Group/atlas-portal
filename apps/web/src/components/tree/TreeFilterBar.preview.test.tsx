// @vitest-environment jsdom
// The bar above the tree in preview mode: the Filter button, whose menu picks
// a preset or which changes to show, above the Collections section. The menu's
// counts come from PreviewDiffProvider (diff.json).

import { describe, it, expect, afterEach, vi } from "vitest";
import { render, screen, cleanup, fireEvent, waitFor, act } from "@testing-library/react";
import "@testing-library/jest-dom/vitest";

vi.mock("../../lib/usersEnabled", () => ({ usersEnabled: () => false }));
vi.mock("../chat/auth", () => ({ useAuth: () => ({ user: null }) }));
vi.mock("../selection/SelectionMissingNote", () => ({ SelectionMissingNote: () => null }));
const docs = vi.hoisted(() => ({ current: null as Record<string, unknown> | null }));
vi.mock("../../hooks/useCurrentDocs", () => ({ useCurrentDocs: () => docs.current }));

import { TreeFilterBar } from "./TreeFilterBar";
import { DataSourceContext, type DataSource } from "../../lib/dataSource";
import { PreviewDiffProvider } from "../../lib/previewDiff";
import { PreviewViewProvider } from "../../lib/previewView";
import { SelectionProvider, useSelection } from "../../lib/selection";

// jsdom hides a [popover] but has no showPopover(); dropping the attribute stands in for opening it.
HTMLElement.prototype.showPopover ??= function (this: HTMLElement) {
  this.removeAttribute("popover");
};

const PREVIEW_SOURCE: DataSource = { base: "/api/preview/abc/", preview: { id: "pr-88", sha: "abc" } };

function mockDiff(diff: Record<string, unknown> | null) {
  vi.spyOn(globalThis, "fetch").mockResolvedValue({
    ok: diff !== null,
    json: () => Promise.resolve(diff),
  } as Response);
}

let sel: ReturnType<typeof useSelection>;
function Probe() {
  sel = useSelection();
  return null;
}

function renderToggle(source: DataSource) {
  return render(
    <DataSourceContext.Provider value={source}>
      <PreviewViewProvider>
        <PreviewDiffProvider>
          <SelectionProvider>
            <Probe />
            <TreeFilterBar />
          </SelectionProvider>
        </PreviewDiffProvider>
      </PreviewViewProvider>
    </DataSourceContext.Provider>,
  );
}

/** The one bar button: it reads "All" until a filter is on. */
const openMenu = async () => fireEvent.click(await screen.findByTitle(/^Filter/));
// By label, not role: jsdom throws cloning the trigger's style while computing roles.
const radio = (name: RegExp) => screen.getByLabelText(name, { selector: "input[type=radio]" });
const presets = () => screen.getAllByRole("radio").filter((r) => r.getAttribute("name") === "preview-preset");

afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
  localStorage.clear();
  docs.current = null;
  window.history.replaceState(null, "", "/");
});

describe("TreeFilterBar in preview", () => {
  it("renders one filter button reading All in preview mode", async () => {
    mockDiff({ added: [], changed: [] });
    renderToggle(PREVIEW_SOURCE);
    expect((await screen.findByTitle(/^Filter/)).textContent).toContain("All");
    expect(screen.getAllByRole("button")).toHaveLength(1);
  });

  it("the menu puts Collections just below Presets, above the change filters", async () => {
    mockDiff({ added: ["a"], changed: [] });
    renderToggle(PREVIEW_SOURCE);
    await openMenu();
    const legends = [...document.querySelectorAll("[data-tree-filter-menu] legend")].map((l) => l.textContent);
    expect(legends.slice(0, 2)).toEqual(["Presets", "Collections"]);
    expect(legends.length).toBeGreaterThan(2);
  });

  it("the selected view reads Selected, checks no preset, and All leaves it", async () => {
    mockDiff({ added: ["a"], changed: [] });
    localStorage.setItem("redline-sky-atlas:selection", JSON.stringify({ v: 1, ids: ["a"] }));
    window.history.replaceState(null, "", "?subset=selected");
    renderToggle(PREVIEW_SOURCE);
    expect((await screen.findByTitle(/^Filter/)).textContent).toContain("Selected");
    await openMenu();
    expect(presets().some((r) => (r as HTMLInputElement).checked)).toBe(false);
    expect(radio(/^Selected/)).toBeChecked();
    fireEvent.click(radio(/^All/));
    await waitFor(() => expect(new URLSearchParams(window.location.search).get("subset")).toBeNull());
  });

  it("an open collection's view reads its name and checks no preset", async () => {
    mockDiff({ added: ["a"], changed: [] });
    localStorage.setItem("redline-sky-atlas:selection", JSON.stringify({ v: 1, ids: ["a"] }));
    window.history.replaceState(null, "", "?subset=selected");
    renderToggle(PREVIEW_SOURCE);
    act(() => sel.setActiveCollectionName("Shared collection", 0, "c9"));
    expect((await screen.findByTitle(/^Filter/)).textContent).toContain("Shared collection");
    await openMenu();
    expect(presets().some((r) => (r as HTMLInputElement).checked)).toBe(false);
  });

  it("the All preset leaves a change filter and keeps the selection; no × sits beside the button", async () => {
    mockDiff({ added: ["a"], changed: ["c"] });
    localStorage.setItem("redline-sky-atlas:selection", JSON.stringify({ v: 1, ids: ["a"] }));
    window.history.replaceState(null, "", "?subset=changed");
    renderToggle(PREVIEW_SOURCE);
    expect((await screen.findByTitle(/^Filter/)).textContent).toContain("Changed only");
    expect(screen.queryByLabelText("Clear filter")).toBeNull();
    expect(screen.getByLabelText("Clear selection").closest("[data-selection-chip]")).not.toBeNull();
    await openMenu();
    fireEvent.click(radio(/^All/));
    await waitFor(() => expect(window.location.search).toBe(""));
    expect(sel.ids.size).toBe(1);
  });

  it("counts Selected as (visible) total under a change filter", async () => {
    mockDiff({ added: ["a"], changed: ["c"] });
    localStorage.setItem("redline-sky-atlas:selection", JSON.stringify({ v: 1, ids: ["a", "u", "gone"] }));
    window.history.replaceState(null, "", "?subset=changed");
    docs.current = { a: {}, c: {}, u: {} };
    renderToggle(PREVIEW_SOURCE);
    expect(await screen.findByLabelText("3 selected: open the Filter menu")).toBeTruthy();
    await openMenu();
    const shown = () => radio(/^Selected/).closest("label")!.querySelector("[data-filter-shown]")!;
    await waitFor(() => expect(shown().textContent).toBe("(1)"));
    expect(shown().parentElement?.lastChild?.textContent).toBe("2");
  });

  it("opens the menu with each row's count", async () => {
    mockDiff({ added: ["a", "b"], changed: ["c", "d"], renumberedOnly: ["d"] });
    renderToggle(PREVIEW_SOURCE);
    await openMenu();
    await waitFor(() => expect(radio(/Changed only/).closest("label")?.textContent).toContain("4"));
    expect(screen.getByLabelText(/Modified/).closest("label")?.textContent).toContain("2");
    expect(screen.getByLabelText(/Renumber-only changes/).closest("label")?.textContent).toContain("1");
  });

  it("gives each change kind the hidden difference a refinement would make", async () => {
    mockDiff({ added: ["a", "b"], changed: ["c", "d"], renumberedOnly: ["d"] });
    renderToggle(PREVIEW_SOURCE);
    await openMenu();
    const edited = (await screen.findByLabelText(/Modified/)).closest("label")!;
    const delta = edited.querySelector('[data-filter-delta="no-renumbered"]');
    expect(delta?.textContent).toBe("(−1)");
    expect(delta?.parentElement?.lastChild?.textContent).toBe("2");
    expect(screen.getByLabelText(/Renumber-only changes/).closest("label")).toHaveAttribute("data-refine", "no-renumbered");
    expect(document.querySelector("[data-tree-filter-menu] style")?.textContent).toContain('[data-filter-delta="no-renumbered"],[data-filter-hint="no-renumbered"]');
    expect(document.querySelector('[data-filter-hint="no-renumbered"]')?.textContent).toBe("Ticking Renumber-only changes hides 1 document.");
  });

  it("a ticked refinement's hint says unticking brings documents back", async () => {
    mockDiff({ added: ["a", "b"], changed: ["c", "d"], renumberedOnly: ["d"] });
    renderToggle(PREVIEW_SOURCE);
    await openMenu();
    fireEvent.click(await screen.findByLabelText(/Renumber-only changes/));
    await waitFor(() =>
      expect(document.querySelector('[data-filter-hint="no-renumbered"]')?.textContent).toBe("Unticking Renumber-only changes brings back 1 document."),
    );
    expect(screen.getByLabelText(/Modified/).closest("label")?.querySelector('[data-filter-delta="no-renumbered"]')?.textContent).toBe("(+1)");
  });

  it("an empty refinement cannot be ticked, and a ticked one says why nothing shows", async () => {
    mockDiff({ added: ["a"], changed: ["c"] });
    renderToggle(PREVIEW_SOURCE);
    await openMenu();
    const box = () => screen.getByLabelText(/Reused doc number/, { selector: "input" });
    await waitFor(() => expect(box()).toBeDisabled());
    expect(box().closest("label")).toHaveAttribute("title", "Disabled as no docs match.");
    expect(document.querySelector('[data-filter-hint="reused-slot"]')?.textContent).toBe("Reused doc number is disabled as no docs match.");
    window.history.replaceState(null, "", "?subset=changed&change=reused-slot");
    cleanup();
    renderToggle(PREVIEW_SOURCE);
    await openMenu();
    await waitFor(() => expect(box()).toBeChecked());
    expect(box()).toBeEnabled();
    expect(document.querySelector('[data-filter-hint="reused-slot"]')?.textContent).toBe(
      "Reused doc number matches no document in this preview, so it hides every change. Unticking it brings back 2 documents.",
    );
  });

  it("a ticked empty refinement that hides nothing is enabled and does not claim to be disabled", async () => {
    window.history.replaceState(null, "", "?subset=changed&change=no-renumbered");
    mockDiff({ added: ["a"], changed: ["c"], renumberedOnly: [] });
    renderToggle(PREVIEW_SOURCE);
    await openMenu();
    const box = await screen.findByLabelText(/Renumber-only changes/, { selector: "input" });
    await waitFor(() => expect(box).toBeChecked());
    expect(box).toBeEnabled();
    expect(document.querySelector('[data-filter-hint="no-renumbered"]')?.textContent).toBe("Renumber-only changes moves no count right now.");
  });

  it("every row shows (visible) total", async () => {
    mockDiff({ added: ["a", "b"], changed: ["c", "d"], renumberedOnly: ["d"] });
    renderToggle(PREVIEW_SOURCE);
    await openMenu();
    const modified = () => screen.getByLabelText(/Modified/).closest("label")!;
    expect(modified().querySelector("[data-filter-shown]")?.textContent).toBe("(2)");
    expect(radio(/Changed only/).closest("label")?.querySelector("[data-filter-shown]")?.textContent).toBe("(4)");
    fireEvent.click(await screen.findByLabelText(/Renumber-only changes/));
    await waitFor(() => expect(modified().querySelector("[data-filter-shown]")?.textContent).toBe("(1)"));
    expect(modified().querySelector("[data-filter-shown]")?.parentElement?.lastChild?.textContent).toBe("2");
  });

  it("a narrowed kind shows a dash; one click unticks it, a second ticks it whole and unticks what narrowed it", async () => {
    mockDiff({ added: ["a", "b"], changed: ["c", "d"], renumberedOnly: ["d"] });
    renderToggle(PREVIEW_SOURCE);
    await openMenu();
    const box = () => screen.getByLabelText(/Modified/, { selector: "input" }) as HTMLInputElement;
    expect(box().indeterminate).toBe(false);
    fireEvent.click(await screen.findByLabelText(/Renumber-only changes/));
    await waitFor(() => expect(box().indeterminate).toBe(true));
    expect(screen.getByLabelText(/^\W*New/, { selector: "input" })).toHaveProperty("indeterminate", false);
    fireEvent.click(box());
    await waitFor(() => expect(box()).not.toBeChecked());
    expect(box().indeterminate).toBe(false);
    fireEvent.click(box());
    await waitFor(() => expect(box()).toBeChecked());
    expect(box().indeterminate).toBe(false);
    expect(screen.getByLabelText(/Renumber-only changes/, { selector: "input" })).not.toBeChecked();
  });

  it("Presets are radios: All, Atlas Post-Edit, Changed only, with All picked by default", async () => {
    mockDiff({ added: ["a"], changed: ["c"], removed: ["r"] });
    renderToggle(PREVIEW_SOURCE);
    await openMenu();
    await screen.findAllByRole("radio");
    const radios = presets();
    expect(radios.map((r) => r.closest("label")?.textContent?.replace(/[()\d–−+]+$/, ""))).toEqual(["All", "Atlas Post-Edit", "Changed only"]);
    expect(radios[0].closest("fieldset")?.querySelector("legend")?.textContent).toBe("Presets");
    expect(radio(/^All/)).toBeChecked();
  });

  it("a preset filters, names itself on the button, and keeps the menu open", async () => {
    mockDiff({ added: ["a"], changed: ["c", "d"], renumberedOnly: ["d"] });
    renderToggle(PREVIEW_SOURCE);
    await openMenu();
    await waitFor(() => expect(radio(/Changed only/).closest("label")?.textContent).toContain("3"));
    fireEvent.click(radio(/Changed only/));
    await waitFor(() => expect(radio(/Changed only/)).toBeChecked());
    expect(screen.getByTitle(/^Filter/).textContent).toContain("Changed only");
    expect(screen.getByText("· 3")).toBeTruthy();
    expect(window.location.search).toContain("subset=changed");
    expect(window.location.search).not.toContain("change=");
  });

  it("Changed only shows both kinds ticked and nothing excluded", async () => {
    mockDiff({ added: ["a"], changed: ["c", "d"], renumberedOnly: ["d"] });
    renderToggle(PREVIEW_SOURCE);
    await openMenu();
    fireEvent.click(radio(/Changed only/));
    await waitFor(() => expect(radio(/Changed only/)).toBeChecked());
    for (const name of [/^\+?\s*New/, /Modified/]) expect(screen.getByLabelText(name)).toBeChecked();
    expect(screen.getByLabelText(/Retitled/)).not.toBeChecked();
    const box = screen.getByLabelText(/Renumber-only changes/);
    expect(box).not.toBeChecked();
    expect(box.closest("fieldset")?.querySelector("legend")?.textContent).toBe("Hide changes");
  });

  it("in the All view, the menu ticks all four kinds and an exclusion keeps the tree", async () => {
    mockDiff({ added: ["a"], changed: ["c", "d"], removed: ["r"], renumberedOnly: ["d"] });
    renderToggle(PREVIEW_SOURCE);
    await openMenu();
    for (const name of [/Unchanged/, /^\+?\s*New/, /Modified/, /Removed/]) expect(screen.getByLabelText(name)).toBeChecked();
    const box = await screen.findByLabelText(/Renumber-only changes/);
    await waitFor(() => expect(box).not.toBeDisabled());
    fireEvent.click(box);
    await waitFor(() => expect(window.location.search).toContain("subset=merged"));
    expect(screen.getByText("All · No renumbers")).toBeTruthy();
    expect(presets().some((r) => (r as HTMLInputElement).checked)).toBe(false);
  });

  it("ticking Hide changes › Renumber-only changes hides those docs and keeps the menu open; the All preset clears it", async () => {
    window.history.replaceState(null, "", "/?subset=changed");
    mockDiff({ added: ["a"], changed: ["c", "d"], renumberedOnly: ["d"] });
    renderToggle(PREVIEW_SOURCE);
    fireEvent.click(await screen.findByText("Changed only"));
    const box = await screen.findByLabelText(/Renumber-only changes/);
    await waitFor(() => expect(box).not.toBeDisabled());
    fireEvent.click(box);
    await waitFor(() => expect(box).toBeChecked());
    expect(screen.getByText("Changed only · No renumbers")).toBeTruthy();
    expect(screen.getByText("· 2")).toBeTruthy();
    expect(window.location.search).toContain("change=no-renumbered");
    fireEvent.click(radio(/^All/));
    await waitFor(() => expect(window.location.search).not.toContain("subset"));
    expect(window.location.search).not.toContain("change");
  });

  it("Atlas Post-Edit sets subset=merged and names itself; the All preset clears it", async () => {
    mockDiff({ added: ["a"], changed: ["c"], removed: ["r"] });
    renderToggle(PREVIEW_SOURCE);
    await openMenu();
    fireEvent.click(radio(/Atlas Post-Edit/));
    await waitFor(() => expect(window.location.search).toBe("?subset=merged"));
    expect(screen.getByTitle(/^Filter/).textContent).toContain("Atlas Post-Edit");
    fireEvent.click(radio(/^All/));
    await waitFor(() => expect(window.location.search).toBe(""));
    expect(radio(/^All/)).toBeChecked();
    expect(screen.getByTitle(/^Filter/).textContent).toContain("All");
  });

  it("greys out the rows an older bundle cannot answer", async () => {
    mockDiff({ added: ["a"], changed: ["c"], retitled: { c: ["Old", "New"] } });
    renderToggle(PREVIEW_SOURCE);
    await openMenu();
    await waitFor(() => expect(screen.getByLabelText(/Retitled/)).not.toBeDisabled());
    expect(screen.getByLabelText(/Renumber-only changes/)).toBeDisabled();
    expect(screen.getByLabelText(/Modified/)).not.toBeDisabled();
    expect(document.querySelector('[data-filter-hint="no-renumbered"]')?.textContent).toBe("This preview was built before this filter existed.");
    expect(document.querySelector('[data-filter-hint="main-also-changed"]')?.textContent).toBe("This preview was built before this filter existed.");
  });
});
