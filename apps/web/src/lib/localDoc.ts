// Reading and saving one document's Markdown in a local folder preview
// (src/server/preview/local-doc.ts).

export const UNREACHABLE = "The server did not answer. Check that `pnpm dev` is running.";

export interface LocalDocSource {
  text: string;
  hash: string;
  file: string;
}

/** `buildError`: the text is in the file, and the Atlas does not build with it. */
export type LocalDocSaved = { hash: string; sha: string } | { hash: string; buildError: string };

async function ask<T extends object>(folderId: string, docId: string, init?: RequestInit): Promise<T | { error: string }> {
  try {
    const res = await fetch(`${import.meta.env.BASE_URL}api/preview/${encodeURIComponent(folderId)}/doc/${docId}`, init);
    const answer = (await res.json()) as T & { error?: string };
    return res.ok ? answer : { error: answer.error === "not-found" || !answer.error ? UNREACHABLE : answer.error };
  } catch {
    return { error: UNREACHABLE };
  }
}

export const loadLocalDoc = (folderId: string, docId: string) => ask<LocalDocSource>(folderId, docId, { cache: "no-store" });

export const saveLocalDoc = (folderId: string, docId: string, doc: { text: string; hash: string }) =>
  ask<LocalDocSaved>(folderId, docId, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(doc) });
