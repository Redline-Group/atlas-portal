// Previewing an atlas folder on this machine, uncommitted edits included. Only
// `pnpm dev` has it: a built app never offers it, and a deployed server never
// answers it (src/server/preview/local-route.ts).

const RECENT_KEY = "preview-local-folders";
const MAX_RECENT = 5;

/** The folder path in `raw`, or null when it is not one. No git ref starts with `/` or `~`. */
export function localPathOf(raw: string): string | null {
  const s = raw.trim();
  return import.meta.env.DEV && /^(\/|~$|~\/)/.test(s) ? s : null;
}

export const isLocalFolderId = (id: string): boolean => /^local:[0-9a-f]{16}$/.test(id);

export function recentFolders(): string[] {
  try {
    const v = JSON.parse(localStorage.getItem(RECENT_KEY) ?? "[]");
    return Array.isArray(v) ? v : [];
  } catch {
    return [];
  }
}

function rememberFolder(path: string): void {
  try {
    localStorage.setItem(RECENT_KEY, JSON.stringify([path, ...recentFolders().filter((p) => p !== path)].slice(0, MAX_RECENT)));
  } catch {
    /* storage unavailable: the folder just is not offered again */
  }
}

const UNREACHABLE = "The server did not answer. Check that `pnpm dev` is running.";

/** Ask the server to open `path`: its preview id, or why it cannot be previewed. */
export async function openLocalFolder(path: string): Promise<{ id: string } | { error: string }> {
  try {
    const res = await fetch(`${import.meta.env.BASE_URL}api/preview/local`, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ path }),
    });
    const answer = (await res.json()) as { id?: string; error?: string };
    if (!res.ok || !answer.id) return { error: res.status === 404 ? UNREACHABLE : (answer.error ?? UNREACHABLE) };
    rememberFolder(path);
    return { id: answer.id };
  } catch {
    return { error: UNREACHABLE };
  }
}
