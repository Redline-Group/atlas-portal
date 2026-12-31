// @vitest-environment jsdom
// Double-clicking a document in a local folder preview edits its Markdown in
// place. Anywhere else a double-click stays two clicks.

import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";

const reload = vi.hoisted(() => vi.fn());
const load = vi.hoisted(() => vi.fn());
const save = vi.hoisted(() => vi.fn());
vi.mock("../../lib/reloadPage", () => ({ reloadPage: reload }));
vi.mock("../../lib/localDoc", () => ({ loadLocalDoc: load, saveLocalDoc: save, UNREACHABLE: "" }));

import { DataSourceContext } from "../../lib/dataSource";
import { reloadAfterEdits, resetLocalEdits } from "../../lib/localEdits";
import { makeFlatEntry, makeNode } from "../../test/fixtures";
import { LocalNotices } from "../preview/LocalNotices";
import { AtlasActionsContext } from "./AtlasActionsContext";
import { CollapsibleNode } from "./CollapsibleNode";

const LOCAL = "local:0123456789abcdef";
const one = makeNode({ id: "one", doc_no: "A.1" });
const two = makeNode({ id: "two", doc_no: "A.2" });
const navigate = vi.fn();
const toggle = vi.fn();

function setup(previewId = LOCAL, selected: string | null = null) {
  const row = (node: typeof one) => <CollapsibleNode entry={makeFlatEntry({ node })} isSelected={selected === node.id} isExpanded={selected !== node.id} />;
  return render(
    <DataSourceContext.Provider value={{ base: "/p/", preview: { id: previewId, sha: "s" } }}>
      <AtlasActionsContext.Provider value={{ navigate, toggle, splitNavigate: vi.fn() }}>
        {row(one)}
        {row(two)}
        <LocalNotices message={null} />
      </AtlasActionsContext.Provider>
    </DataSourceContext.Provider>,
  );
}

const click = (id: string, detail: number) => {
  const title = document.getElementById(id)!.querySelector(".atlas-node-title")!;
  fireEvent.mouseDown(title, { detail });
  fireEvent.click(title, { detail });
};
const doubleClick = async (first: string, second = first) => {
  await act(async () => {
    click(first, 1);
    click(second, 2);
  });
};
const editor = () => screen.queryByRole("textbox") as HTMLTextAreaElement | null;

beforeEach(() => {
  resetLocalEdits();
  for (const f of [reload, load, save, navigate, toggle]) f.mockReset();
  load.mockResolvedValue({ text: "raw `md`", hash: "h1", file: "content/x.md" });
});
afterEach(cleanup);

describe("double-click", () => {
  it("opens the raw Markdown in a local folder preview", async () => {
    setup();
    await doubleClick("one");
    expect(load).toHaveBeenCalledWith(LOCAL, "one");
    expect(editor()!.value).toBe("raw `md`");
    expect(document.getElementById("one")!.contains(editor())).toBe(true);
    expect(navigate).toHaveBeenCalledOnce();
  });

  it("edits the document the first click was on when the reader moved under the second", async () => {
    setup();
    await doubleClick("one", "two");
    expect(load).toHaveBeenCalledWith(LOCAL, "one");
    expect(navigate).toHaveBeenCalledOnce();
  });

  it("reopens the body its first click hid", async () => {
    setup(LOCAL, "one");
    await doubleClick("one");
    expect(toggle).toHaveBeenCalledTimes(2);
  });

  it("does nothing new in any other preview", async () => {
    setup("pull-12");
    await doubleClick("one");
    expect(load).not.toHaveBeenCalled();
    expect(navigate).toHaveBeenCalledTimes(2);
  });
});

describe("the editor", () => {
  const type = (value: string) => fireEvent.change(editor()!, { target: { value } });

  it("saves on the keyboard, and reloads", async () => {
    save.mockResolvedValue({ hash: "h2", sha: "new" });
    setup();
    await doubleClick("one");
    type("changed");
    await act(async () => void fireEvent.keyDown(editor()!, { key: "s", metaKey: true }));
    expect(save).toHaveBeenCalledWith(LOCAL, "one", { text: "changed", hash: "h1" });
    expect(reload).toHaveBeenCalledOnce();
  });

  it("ignores Escape while there is unsaved text, and closes on it otherwise", async () => {
    setup();
    await doubleClick("one");
    type("changed");
    fireEvent.keyDown(editor()!, { key: "Escape" });
    expect(editor()!.value).toBe("changed");
    type("raw `md`");
    fireEvent.keyDown(editor()!, { key: "Escape" });
    expect(editor()).toBeNull();
  });

  it("shows what a save would change while the reader types", async () => {
    setup();
    await doubleClick("one");
    const redline = () => screen.queryByRole("region", { name: "Unsaved changes" });
    expect(redline()).toBeNull();
    await act(async () => void type("raw `txt`"));
    expect(redline()!.querySelector("del")!.textContent).toBe("md");
    expect(redline()!.querySelector("ins")!.textContent).toBe("txt");
    await act(async () => void type("raw `md`"));
    expect(redline()).toBeNull();
  });

  it("shows why a save was refused and keeps the text", async () => {
    save.mockResolvedValue({ error: "It changed on disk." });
    setup();
    await doubleClick("one");
    type("changed");
    await act(async () => void fireEvent.click(screen.getByRole("button", { name: "Save" })));
    expect(screen.getByRole("alert").textContent).toBe("It changed on disk.");
    expect(editor()!.value).toBe("changed");
  });

  it("holds a reload, says so, and lets the browser warn about unsaved text", async () => {
    setup();
    await doubleClick("one");
    type("changed");
    act(() => reloadAfterEdits());
    expect(screen.getByRole("status").textContent).toContain("A.1");
    expect(window.dispatchEvent(new Event("beforeunload", { cancelable: true }))).toBe(false);
    fireEvent.click(screen.getByRole("button", { name: "Discard changes" }));
    expect(reload).toHaveBeenCalledOnce();
  });
});
