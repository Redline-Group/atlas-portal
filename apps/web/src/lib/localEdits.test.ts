import { beforeEach, describe, expect, it, vi } from "vitest";

const reload = vi.hoisted(() => vi.fn());
const load = vi.hoisted(() => vi.fn());
const save = vi.hoisted(() => vi.fn());
vi.mock("./reloadPage", () => ({ reloadPage: reload }));
vi.mock("./localDoc", () => ({ loadLocalDoc: load, saveLocalDoc: save }));

import { anyUnsaved, closeEdit, openEdit, reloadAfterEdits, resetLocalEdits, saveEdit, typeEdit } from "./localEdits";

const FOLDER = "local:0123456789abcdef";
const doc = (id: string) => ({ id, doc_no: `A.${id}` });

beforeEach(() => {
  resetLocalEdits();
  for (const f of [reload, load, save]) f.mockReset();
  load.mockResolvedValue({ text: "old", hash: "h1", file: "content/x.md" });
});

describe("the reload after a change on disk", () => {
  it("happens at once with no editor open", () => {
    reloadAfterEdits();
    expect(reload).toHaveBeenCalledOnce();
  });

  it("waits for every open editor to close", async () => {
    await openEdit(FOLDER, doc("1"));
    await openEdit(FOLDER, doc("2"));
    reloadAfterEdits();
    closeEdit("1");
    expect(reload).not.toHaveBeenCalled();
    closeEdit("2");
    expect(reload).toHaveBeenCalledOnce();
  });

  it("does not happen when an editor closes and nothing changed", async () => {
    await openEdit(FOLDER, doc("1"));
    closeEdit("1");
    expect(reload).not.toHaveBeenCalled();
  });
});

describe("saving", () => {
  it("sends the text with the hash it was opened at, then reloads", async () => {
    save.mockResolvedValue({ hash: "h2", sha: "s" });
    await openEdit(FOLDER, doc("1"));
    typeEdit("1", "new");
    expect(anyUnsaved()).toBe(true);
    await saveEdit(FOLDER, "1");
    expect(save).toHaveBeenCalledWith(FOLDER, "1", { text: "new", hash: "h1" });
    expect(reload).toHaveBeenCalledOnce();
    expect(anyUnsaved()).toBe(false);
  });

  it("keeps the text when the server refuses it", async () => {
    save.mockResolvedValue({ error: "changed on disk" });
    await openEdit(FOLDER, doc("1"));
    typeEdit("1", "new");
    await saveEdit(FOLDER, "1");
    expect(anyUnsaved()).toBe(true);
    expect(reload).not.toHaveBeenCalled();
  });

  it("stays open on text that does not build, and saves the next try over it", async () => {
    save.mockResolvedValueOnce({ hash: "h2", buildError: "bad" }).mockResolvedValueOnce({ hash: "h3", sha: "s" });
    await openEdit(FOLDER, doc("1"));
    typeEdit("1", "broken");
    await saveEdit(FOLDER, "1");
    expect(anyUnsaved()).toBe(false);
    expect(reload).not.toHaveBeenCalled();
    typeEdit("1", "fixed");
    await saveEdit(FOLDER, "1");
    expect(save).toHaveBeenLastCalledWith(FOLDER, "1", { text: "fixed", hash: "h2" });
    expect(reload).toHaveBeenCalledOnce();
  });

  it("closes without a request when nothing changed", async () => {
    await openEdit(FOLDER, doc("1"));
    await saveEdit(FOLDER, "1");
    expect(save).not.toHaveBeenCalled();
    expect(reload).not.toHaveBeenCalled();
  });
});
