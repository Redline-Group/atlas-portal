// The "made for" label on a collection card, from the preview id it was made in.
// Shared by the server (the shared read) and the browser (the cards). Mirrors the
// id grammar in src/server/preview/resolve.ts decodeId.

const CANONICAL_OWNER = "sky-ecosystem";
const SHA_RE = /^[0-9a-f]{40}$/i;
const PULL_RE = /^pull-(\d+)$/;

/** Shown in place of the real label to a viewer who may not see a private preview. */
export const PRIVATE_MADE_FOR_LABEL = "Private";

/** `pull-256` → `sky-ecosystem#256`, `owner:repo:pull-12` → `owner#12`,
 *  `owner:feat~x` → `owner:feat/x`, `feat~x` → `feat/x`, a SHA → its first 7 characters. */
export function madeForLabel(id: string): string {
  if (SHA_RE.test(id)) return id.slice(0, 7).toLowerCase();
  const pr = id.match(PULL_RE);
  if (pr) return `${CANONICAL_OWNER}#${pr[1]}`;
  const parts = id.split(":");
  const ref = (parts.at(-1) ?? "").replaceAll("~", "/");
  if (parts.length === 1) return ref;
  const owner = parts[0];
  const forkPr = ref.match(PULL_RE);
  return forkPr ? `${owner}#${forkPr[1]}` : `${owner}:${ref}`;
}

/** The Filter button's name for a shared collection whose name the viewer may not see. */
export const UNNAMED_COLLECTION = "Shared collection";
