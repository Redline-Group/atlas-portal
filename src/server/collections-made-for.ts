// The preview a collection was made in: resolved once at creation, and the check
// that decides whether a viewer may see a private preview collection's name and label.
import { sql } from "./db.ts";
import { getSessionUser } from "./session.ts";
import { isInternalUser } from "./auth-me.ts";
import { authorizeUserRepoAccess, type AccessDecision } from "./preview/access.ts";
import { resolveAuthorized } from "./preview/open-gate.ts";
import { bundleReady, readMeta, type PreviewMeta } from "./preview/cache.ts";
import { normalizePreviewId } from "./preview/tool-access.ts";

export interface MadeFor {
  madeFor: string;
  repo: string;
  private: boolean;
}

export interface MadeForDeps {
  open: typeof resolveAuthorized;
  authorize: (userId: string, repo: string) => Promise<AccessDecision>;
  /** The built bundle's meta, or null when none is ready. */
  meta: (sha: string) => PreviewMeta | null;
}

/** The built bundle's meta, or null when none is ready. */
export const readyMeta = (sha: string): PreviewMeta | null => (bundleReady(sha) ? readMeta(sha) : null);

const DEFAULT_DEPS: MadeForDeps = { open: resolveAuthorized, authorize: authorizeUserRepoAccess, meta: readyMeta };

/** Resolves `raw` as `userId` would open it. A private repo the user cannot read,
 *  and an id that does not resolve, both answer 404 so a save cannot probe either. */
export async function resolveMadeFor(
  userId: string,
  raw: unknown,
  deps: MadeForDeps = DEFAULT_DEPS,
): Promise<MadeFor | { status: 404 | 503 }> {
  const id = normalizePreviewId(raw);
  if (!id) return { status: 404 };
  const opened = await deps.open(id, (repo) => deps.authorize(userId, repo));
  if ("denied" in opened) return { status: opened.denied === "unavailable" ? 503 : 404 };
  const { r } = opened;
  // A stale previews row can resolve a private bundle as public; the bundle's own
  // meta wins, as bundleAccess in tool-access.ts rules for the preview tools.
  const meta = deps.meta(r.sha);
  if (meta?.private && !r.private) {
    const d = await deps.authorize(userId, meta.repo);
    if (d !== "ok") return { status: d === "unavailable" ? 503 : 404 };
    return { madeFor: id, repo: meta.repo, private: true };
  }
  return { madeFor: id, repo: r.repo, private: r.private === true };
}

export interface ViewerDeps {
  session: (req: Request) => Promise<{ userId: string } | null>;
  internal: (userId: string) => Promise<boolean>;
  authorize: (userId: string, repo: string) => Promise<AccessDecision>;
}

async function internalById(userId: string): Promise<boolean> {
  const rows = (await sql`SELECT provider, github_login FROM users WHERE id = ${userId}`) as {
    provider: string;
    github_login: string | null;
  }[];
  return rows[0] ? isInternalUser(rows[0]) : false;
}

const DEFAULT_VIEWER: ViewerDeps = {
  session: async (req) => {
    const s = await getSessionUser(req);
    return s ? { userId: s.user.id } : null;
  },
  internal: internalById,
  authorize: authorizeUserRepoAccess,
};

/** May this viewer see the name and label of a collection made for private `repo`?
 *  A signed-in team member or a user GitHub lets read the repo. Every doubt is no. */
export async function viewerCleared(req: Request, repo: string | null, deps: ViewerDeps = DEFAULT_VIEWER): Promise<boolean> {
  try {
    const viewer = await deps.session(req);
    if (!viewer) return false;
    if (await deps.internal(viewer.userId)) return true;
    return repo !== null && (await deps.authorize(viewer.userId, repo)) === "ok";
  } catch {
    return false;
  }
}
