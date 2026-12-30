// The documents open for editing in a local folder preview. A store outside
// React, so a row that unmounts as the reader moves keeps its text, and so the
// reload after a save on disk can wait until no editor is open.

import { useSyncExternalStore } from "react";
import { loadLocalDoc, saveLocalDoc } from "./localDoc";
import { reloadPage } from "./reloadPage";

export interface LocalEdit {
  /** `failed`: the Markdown could not be read, and `problem` says why. */
  phase: "editing" | "saving" | "failed";
  docNo: string;
  file: string;
  /** What is on disk, as last read or saved. */
  saved: string;
  text: string;
  hash: string;
  problem: string | null;
}

type Edits = ReadonlyMap<string, LocalEdit>;

let edits: Edits = new Map();
let reloadHeld = false;
const listeners = new Set<() => void>();

function publish(next: Edits): void {
  edits = next;
  for (const tell of listeners) tell();
}

function change(docId: string, part: Partial<LocalEdit>): void {
  const edit = edits.get(docId);
  if (edit) publish(new Map(edits).set(docId, { ...edit, ...part }));
}

const subscribe = (tell: () => void) => {
  listeners.add(tell);
  return () => void listeners.delete(tell);
};

/** The open edit of one document. Its identity changes only with that document's own edit. */
export const useLocalEdit = (docId: string): LocalEdit | undefined => useSyncExternalStore(subscribe, () => edits.get(docId));

/** The open edits while a newer version waits for them, otherwise null. */
export const useHeldEdits = (): Edits | null => useSyncExternalStore(subscribe, () => (reloadHeld && edits.size ? edits : null));

export const isUnsaved = (edit: LocalEdit): boolean => edit.phase !== "failed" && edit.text !== edit.saved;
export const anyUnsaved = (): boolean => [...edits.values()].some(isUnsaved);

export async function openEdit(folderId: string, doc: { id: string; doc_no: string }): Promise<void> {
  if (edits.has(doc.id)) return;
  const source = await loadLocalDoc(folderId, doc.id);
  if (edits.has(doc.id)) return;
  const blank = { docNo: doc.doc_no, file: "", saved: "", text: "", hash: "", problem: null };
  const edit: LocalEdit =
    "error" in source
      ? { ...blank, phase: "failed", problem: source.error }
      : { ...blank, ...source, phase: "editing", saved: source.text };
  publish(new Map(edits).set(doc.id, edit));
}

export const typeEdit = (docId: string, text: string): void => change(docId, { text });

/** Reload into the newest build now, or once the last editor closes. */
export function reloadAfterEdits(): void {
  if (edits.size === 0) return reloadPage();
  reloadHeld = true;
  publish(new Map(edits));
}

export function closeEdit(docId: string): void {
  const next = new Map(edits);
  next.delete(docId);
  publish(next);
  if (reloadHeld && next.size === 0) reloadPage();
}

export async function saveEdit(folderId: string, docId: string): Promise<void> {
  const edit = edits.get(docId);
  if (edit?.phase !== "editing") return;
  if (!isUnsaved(edit)) return closeEdit(docId);
  change(docId, { phase: "saving", problem: null });
  const result = await saveLocalDoc(folderId, docId, { text: edit.text, hash: edit.hash });
  if ("error" in result) return change(docId, { phase: "editing", problem: result.error });
  if ("buildError" in result) {
    const problem = `Saved, but the Atlas does not build with this text: ${result.buildError}`;
    return change(docId, { phase: "editing", saved: edit.text, hash: result.hash, problem });
  }
  reloadHeld = true;
  closeEdit(docId);
}

/** For tests: no open edits, and no reload waiting. */
export function resetLocalEdits(): void {
  reloadHeld = false;
  publish(new Map());
}
